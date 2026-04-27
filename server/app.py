"""
SentimentSense - Flask Backend
Main application with all API routes.
"""
import os
import re
import io
import json
import requests
from datetime import datetime, timedelta
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
import joblib
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# Initialize Flask app
app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"])
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///sentimentsense.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Grok API config
GROK_API_KEY = os.environ.get('GROK_API_KEY', '')
GROK_URL = 'https://api.x.ai/v1'

# Load ML models
sentiment_pipeline = None
emotion_pipeline = None
emotion_vectorizer = None

try:
    sentiment_pipeline = joblib.load('models/sentiment_model.pkl')
    print("Sentiment model loaded.")
except Exception as e:
    print(f"Warning: Could not load sentiment model: {e}")

try:
    emotion_pipeline = joblib.load('models/emotion_model.pkl')
    print("Emotion model loaded.")
except Exception as e:
    print(f"Warning: Could not load emotion model: {e}")

try:
    emotion_vectorizer = joblib.load('models/emotion_vectorizer.pkl')
except Exception:
    pass


# ============================================================
# Database Model
# ============================================================
class AnalysisRecord(db.Model):
    __tablename__ = 'analysis_records'

    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.Text, nullable=False)
    text_preview = db.Column(db.String(100))
    sentiment = db.Column(db.String(20))
    confidence = db.Column(db.Float)
    positive_score = db.Column(db.Float)
    negative_score = db.Column(db.Float)
    neutral_score = db.Column(db.Float)
    dominant_emotion = db.Column(db.String(30))
    emotions_json = db.Column(db.Text)
    word_count = db.Column(db.Integer)
    char_count = db.Column(db.Integer)
    language = db.Column(db.String(10), default='en')
    grok_explanation = db.Column(db.Text)
    session_id = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'text_preview': self.text_preview,
            'text': self.text,
            'sentiment': self.sentiment,
            'confidence': self.confidence,
            'scores': {
                'positive': self.positive_score,
                'negative': self.negative_score,
                'neutral': self.neutral_score,
            },
            'dominant_emotion': self.dominant_emotion,
            'emotions': json.loads(self.emotions_json) if self.emotions_json else {},
            'word_count': self.word_count,
            'char_count': self.char_count,
            'language': self.language,
            'grok_explanation': self.grok_explanation,
            'session_id': self.session_id,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


# ============================================================
# Text Preprocessing
# ============================================================
def preprocess_text(text):
    """Clean and preprocess text."""
    text = str(text).lower()
    text = re.sub(r'http\S+|www\S+|@\w+|#\w+', '', text)
    text = re.sub(r'[^a-z\s\']', ' ', text)
    lemmatizer = WordNetLemmatizer()
    stop_words = set(stopwords.words('english'))
    tokens = [lemmatizer.lemmatize(w) for w in text.split()
              if w not in stop_words and len(w) > 2]
    return ' '.join(tokens)


def get_word_count(text):
    return len(str(text).split())


def get_char_count(text):
    return len(str(text))


# Create tables
with app.app_context():
    db.create_all()


# ============================================================
# Helper: Grok API call
# ============================================================
def call_grok(prompt, system_prompt="You are an expert NLP analyst."):
    """Call Grok API and return response text."""
    if not GROK_API_KEY:
        return None
    try:
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {GROK_API_KEY}"
        }
        payload = {
            "model": "grok-3-latest",
            "max_tokens": 400,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ]
        }
        resp = requests.post(GROK_URL, json=payload, headers=headers, timeout=15)
        resp.raise_for_status()
        return resp.json()['choices'][0]['message']['content']
    except Exception as e:
        print(f"Grok API error: {e}")
        return None


# ============================================================
# API Routes
# ============================================================

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'ok',
        'model_loaded': sentiment_pipeline is not None and emotion_pipeline is not None,
        'version': '1.0.0'
    })


@app.route('/api/analyze', methods=['POST'])
def analyze_text():
    """Analyze sentiment and emotion for a single text."""
    try:
        data = request.get_json()
        if not data or 'text' not in data:
            return jsonify({'error': 'No text provided'}), 400

        text = data['text'].strip()
        if not text:
            return jsonify({'error': 'Empty text'}), 400

        if sentiment_pipeline is None or emotion_pipeline is None:
            return jsonify({'error': 'Models not loaded'}), 503

        # Preprocess
        cleaned = preprocess_text(text)

        # Sentiment prediction
        sentiment_label = sentiment_pipeline.predict([cleaned])[0]
        # Convert to string
        if isinstance(sentiment_label, (int, float)):
            sentiment = 'positive' if sentiment_label == 1 else 'negative'
        else:
            sentiment = str(sentiment_label).lower()
            # Map 'pos'/'neg' to 'positive'/'negative'
            if sentiment in ('pos', 'positive', '1'):
                sentiment = 'positive'
            elif sentiment in ('neg', 'negative', '0'):
                sentiment = 'negative'

        # Sentiment confidence scores
        try:
            sentiment_proba = sentiment_pipeline.predict_proba([cleaned])[0]
            # Assuming binary classification: [negative, positive] or [positive, negative]
            # We'll assume order is [negative, positive] based on typical scikit-learn
            if len(sentiment_proba) >= 2:
                negative_score = float(sentiment_proba[0])
                positive_score = float(sentiment_proba[1])
            else:
                positive_score = float(sentiment_proba[0]) if sentiment == 'positive' else 0.0
                negative_score = 1.0 - positive_score
            # Ensure they sum to ~1
            neutral_score = max(0.0, 1.0 - positive_score - negative_score)
            confidence = max(positive_score, negative_score, neutral_score)
            scores = {
                'positive': round(positive_score, 4),
                'negative': round(negative_score, 4),
                'neutral': round(neutral_score, 4)
            }
        except Exception as e:
            print(f"Sentiment proba error: {e}")
            scores = {'positive': 0.5, 'negative': 0.3, 'neutral': 0.2}
            confidence = 0.5

        # Emotion prediction
        try:
            emotion_proba = emotion_pipeline.predict_proba([cleaned])[0]
            # Get class names from the classifier step
            clf = emotion_pipeline.named_steps.get('clf')
            if clf and hasattr(clf, 'classes_'):
                emotion_classes = clf.classes_
            else:
                emotion_classes = ['joy', 'sadness', 'anger', 'fear', 'surprise', 'disgust']
            emotions = {}
            for i, cls in enumerate(emotion_classes):
                emotions[str(cls).lower()] = round(float(emotion_proba[i]), 4)
            # Map to our 6 core emotions
            core_emotions = {
                'joy': emotions.get('joy', 0.0),
                'sadness': emotions.get('sadness', 0.0),
                'anger': emotions.get('anger', 0.0),
                'fear': emotions.get('fear', 0.0),
                'surprise': emotions.get('surprise', 0.0),
                'disgust': emotions.get('disgust', 0.0),
            }
            dominant_emotion = max(core_emotions, key=core_emotions.get)
        except Exception as e:
            print(f"Emotion prediction error: {e}")
            core_emotions = {'joy': 0.2, 'sadness': 0.2, 'anger': 0.2,
                             'fear': 0.2, 'surprise': 0.1, 'disgust': 0.1}
            dominant_emotion = 'joy'

        # Key phrases (using TF-IDF top features)
        key_phrases = []
        try:
            tfidf = sentiment_pipeline.named_steps.get('tfidf')
            if tfidf:
                tfidf_result = tfidf.transform([cleaned])
                feature_names = tfidf.get_feature_names_out()
                indices = tfidf_result[0].nonzero()[1]
                sorted_indices = sorted(indices, key=lambda i: tfidf_result[0, i], reverse=True)
                key_phrases = [feature_names[i] for i in sorted_indices[:5]]
        except Exception as e:
            print(f"Key phrase extraction error: {e}")

        # Stats
        word_count = get_word_count(text)
        char_count = get_char_count(text)

        # Save to DB
        record = AnalysisRecord(
            text=text,
            text_preview=text[:100],
            sentiment=sentiment,
            confidence=confidence,
            positive_score=scores.get('positive', 0),
            negative_score=scores.get('negative', 0),
            neutral_score=scores.get('neutral', 0),
            dominant_emotion=dominant_emotion,
            emotions_json=json.dumps(core_emotions),
            word_count=word_count,
            char_count=char_count,
            language='en',
            session_id=request.headers.get('X-Session-ID', 'default')
        )
        db.session.add(record)
        db.session.commit()

        return jsonify({
            'sentiment': sentiment,
            'confidence': confidence,
            'scores': scores,
            'emotions': core_emotions,
            'dominant_emotion': dominant_emotion,
            'word_count': word_count,
            'char_count': char_count,
            'key_phrases': key_phrases,
            'id': record.id
        })

    except Exception as e:
        print(f"Analyze error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/analyze/batch', methods=['POST'])
def analyze_batch():
    """Analyze multiple texts at once."""
    try:
        data = request.get_json()
        if not data or 'texts' not in data:
            return jsonify({'error': 'No texts provided'}), 400

        texts = data['texts']
        if not isinstance(texts, list) or len(texts) == 0:
            return jsonify({'error': 'texts must be a non-empty list'}), 400
        if len(texts) > 50:
            return jsonify({'error': 'Maximum 50 texts per batch'}), 400

        results = []
        summary = {'positive': 0, 'negative': 0, 'neutral': 0}

        for text in texts:
            text = str(text).strip()
            if not text:
                continue

            cleaned = preprocess_text(text)

            # Sentiment
            try:
                sentiment_label = sentiment_pipeline.predict([cleaned])[0]
                if isinstance(sentiment_label, (int, float)):
                    sentiment = 'positive' if sentiment_label == 1 else 'negative'
                else:
                    sentiment = str(sentiment_label).lower()
                    if sentiment in ('pos', 'positive', '1'):
                        sentiment = 'positive'
                    elif sentiment in ('neg', 'negative', '0'):
                        sentiment = 'negative'

                sentiment_proba = sentiment_pipeline.predict_proba([cleaned])[0]
                if len(sentiment_proba) >= 2:
                    negative_score = float(sentiment_proba[0])
                    positive_score = float(sentiment_proba[1])
                else:
                    positive_score = float(sentiment_proba[0]) if sentiment == 'positive' else 0.0
                    negative_score = 1.0 - positive_score
                neutral_score = max(0.0, 1.0 - positive_score - negative_score)
                confidence = max(positive_score, negative_score, neutral_score)
                scores = {
                    'positive': round(positive_score, 4),
                    'negative': round(negative_score, 4),
                    'neutral': round(neutral_score, 4)
                }
            except Exception as e:
                print(f"Batch sentiment error: {e}")
                sentiment = 'neutral'
                scores = {'positive': 0.33, 'negative': 0.33, 'neutral': 0.34}
                confidence = 0.34

            # Emotion
            try:
                emotion_proba = emotion_pipeline.predict_proba([cleaned])[0]
                clf = emotion_pipeline.named_steps.get('clf')
                if clf and hasattr(clf, 'classes_'):
                    emotion_classes = clf.classes_
                else:
                    emotion_classes = ['joy', 'sadness', 'anger', 'fear', 'surprise', 'disgust']
                emotions = {}
                for i, cls in enumerate(emotion_classes):
                    emotions[str(cls).lower()] = round(float(emotion_proba[i]), 4)
                core_emotions = {
                    'joy': emotions.get('joy', 0.0),
                    'sadness': emotions.get('sadness', 0.0),
                    'anger': emotions.get('anger', 0.0),
                    'fear': emotions.get('fear', 0.0),
                    'surprise': emotions.get('surprise', 0.0),
                    'disgust': emotions.get('disgust', 0.0),
                }
                dominant_emotion = max(core_emotions, key=core_emotions.get)
            except Exception as e:
                print(f"Batch emotion error: {e}")
                core_emotions = {'joy': 0.2, 'sadness': 0.2, 'anger': 0.2,
                                 'fear': 0.2, 'surprise': 0.1, 'disgust': 0.1}
                dominant_emotion = 'joy'

            results.append({
                'text': text[:200],
                'sentiment': sentiment,
                'confidence': confidence,
                'scores': scores,
                'emotions': core_emotions,
                'dominant_emotion': dominant_emotion,
                'word_count': get_word_count(text),
            })
            summary[sentiment] = summary.get(sentiment, 0) + 1

        return jsonify({
            'results': results,
            'summary': summary,
            'total': len(results)
        })

    except Exception as e:
        print(f"Batch analyze error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/grok/explain', methods=['POST'])
def grok_explain():
    """Get Grok AI explanation for sentiment analysis."""
    try:
        data = request.get_json()
        text = data.get('text', '')
        sentiment = data.get('sentiment', '')
        confidence = data.get('confidence', 0)
        emotions = data.get('emotions', {})
        analysis_id = data.get('analysis_id')

        emotion_str = ', '.join([f"{k} {v*100:.1f}%" for k, v in emotions.items()])

        system_prompt = (
            "You are an expert computational linguist and NLP analyst. "
            "Analyze text sentiment results clearly and insightfully. "
            "Format your response as exactly 3 labeled sections."
        )
        user_prompt = (
            f"Text: '{text[:500]}'\n"
            f"ML Analysis: {sentiment} sentiment, {confidence*100:.1f}% confidence\n"
            f"Emotion breakdown: {emotion_str}\n\n"
            "Provide analysis in these 3 sections:\n"
            "[WHY THIS SENTIMENT]: Which specific words/phrases drive this classification? Name them.\n"
            "[EMOTIONAL NUANCE]: What subtle emotions exist beyond the dominant one? "
            "Is it sarcasm, irony, or mixed feelings?\n"
            "[AUTHOR INSIGHT]: What does this text reveal about the writer's state of mind, intent, or context?"
        )

        explanation = call_grok(user_prompt, system_prompt=system_prompt)

        # Save to DB if analysis_id provided
        if analysis_id and explanation:
            record = AnalysisRecord.query.get(analysis_id)
            if record:
                record.grok_explanation = explanation
                db.session.commit()

        return jsonify({'explanation': explanation})

    except Exception as e:
        print(f"Grok explain error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/grok/chat', methods=['POST'])
def grok_chat():
    """SentimentBot chat endpoint."""
    try:
        data = request.get_json()
        messages = data.get('messages', [])

        system_prompt = (
            "You are SentimentBot, an AI assistant specialized in NLP and text analysis for SentimentSense. "
            "You help users understand: What their sentiment scores mean, how the ML model works "
            "(TF-IDF + Logistic Regression), tips to write more positive/effective text, "
            "what specific emotions indicate, how to interpret confidence scores, "
            "and the difference between sentiment and emotion. "
            "Keep answers under 3 sentences. Be friendly and educational."
        )

        # Build conversation for Grok
        grok_messages = []
        for m in messages:
            grok_messages.append({'role': m.get('role', 'user'), 'content': m.get('content', '')})

        # We'll send the last message as the user prompt, with system prompt
        if grok_messages:
            last_msg = grok_messages[-1]['content']
        else:
            last_msg = ""

        reply = call_grok(last_msg, system_prompt=system_prompt)

        return jsonify({'reply': reply})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/grok/improve-text', methods=['POST'])
def improve_text():
    """Rewrite text to target sentiment."""
    try:
        data = request.get_json()
        text = data.get('text', '')
        target_sentiment = data.get('target_sentiment', 'positive')

        system_prompt = (
            f"You are a writing assistant. Rewrite the given text to have a more {target_sentiment} tone "
            f"while preserving the core meaning. Output ONLY the rewritten text, nothing else."
        )
        user_prompt = f"Rewrite this text to be more {target_sentiment}:\n\n{text}"

        rewritten = call_grok(user_prompt, system_prompt=system_prompt, max_tokens=300)
        return jsonify({'original': text, 'rewritten': rewritten, 'target_sentiment': target_sentiment})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/history', methods=['GET'])
def get_history():
    """Get paginated analysis history."""
    try:
        limit = int(request.args.get('limit', 20))
        offset = int(request.args.get('offset', 0))
        filter_sentiment = request.args.get('filter')
        search = request.args.get('search', '').lower()
        sort = request.args.get('sort', 'newest')

        query = AnalysisRecord.query

        # Filter by sentiment
        if filter_sentiment and filter_sentiment != 'all':
            query = query.filter(AnalysisRecord.sentiment == filter_sentiment)

        # Search
        if search:
            query = query.filter(AnalysisRecord.text.ilike(f'%{search}%'))

        # Sort
        if sort == 'newest':
            query = query.order_by(AnalysisRecord.created_at.desc())
        elif sort == 'oldest':
            query = query.order_by(AnalysisRecord.created_at.asc())
        elif sort == 'highest_confidence':
            query = query.order_by(AnalysisRecord.confidence.desc())
        elif sort == 'lowest_confidence':
            query = query.order_by(AnalysisRecord.confidence.asc())

        total = query.count()
        records = query.limit(limit).offset(offset).all()

        return jsonify({
            'records': [r.to_dict() for r in records],
            'total': total,
            'page': (offset // limit) + 1,
            'limit': limit
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get analytics statistics."""
    try:
        total = AnalysisRecord.query.count()

        # Sentiment breakdown
        pos_count = AnalysisRecord.query.filter_by(sentiment='positive').count()
        neg_count = AnalysisRecord.query.filter_by(sentiment='negative').count()
        neu_count = AnalysisRecord.query.filter_by(sentiment='neutral').count()
        sentiment_breakdown = {'positive': pos_count, 'negative': neg_count, 'neutral': neu_count}

        # Emotion breakdown
        from sqlalchemy import func
        emotion_counts = {}
        records = AnalysisRecord.query.all()
        for r in records:
            if r.dominant_emotion:
                emotion_counts[r.dominant_emotion] = emotion_counts.get(r.dominant_emotion, 0) + 1
        emotion_breakdown = emotion_counts

        # Average confidence
        if total > 0:
            avg_confidence = db.session.query(func.avg(AnalysisRecord.confidence)).scalar() or 0
        else:
            avg_confidence = 0

        # Analyses today
        today = datetime.utcnow().date()
        analyses_today = AnalysisRecord.query.filter(
            func.date(AnalysisRecord.created_at) == today
        ).count()

        # Most analyzed sentiment
        most_common = 'positive'
        if neg_count > pos_count and neg_count > neu_count:
            most_common = 'negative'
        elif neu_count > pos_count and neu_count > neg_count:
            most_common = 'neutral'

        # Peak hour
        hour_counts = {}
        for r in records:
            if r.created_at:
                hour = r.created_at.hour
                hour_counts[hour] = hour_counts.get(hour, 0) + 1
        peak_hour = max(hour_counts, key=hour_counts.get) if hour_counts else 12

        # Weekly trend (last 14 days)
        weekly_trend = []
        for i in range(13, -1, -1):
            date = datetime.utcnow().date() - timedelta(days=i)
            count = AnalysisRecord.query.filter(
                func.date(AnalysisRecord.created_at) == date
            ).count()
            weekly_trend.append({'date': date.isoformat(), 'count': count})

        return jsonify({
            'total_analyses': total,
            'sentiment_breakdown': sentiment_breakdown,
            'emotion_breakdown': emotion_breakdown,
            'avg_confidence': round(float(avg_confidence), 4) if avg_confidence else 0,
            'analyses_today': analyses_today,
            'most_analyzed_sentiment': most_common,
            'peak_hour': peak_hour,
            'weekly_trend': weekly_trend
        })

    except Exception as e:
        print(f"Stats error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/history/export', methods=['GET'])
def export_history():
    """Export history as CSV or JSON."""
    try:
        format_type = request.args.get('format', 'csv')
        records = AnalysisRecord.query.order_by(AnalysisRecord.created_at.desc()).all()

        if format_type == 'json':
            data = [r.to_dict() for r in records]
            response = app.response_class(
                response=json.dumps(data, indent=2),
                mimetype='application/json',
                headers={'Content-Disposition': 'attachment; filename=sentimentsense_export.json'}
            )
            return response
        else:
            output = io.StringIO()
            writer = csv.writer(output)
            writer.writerow(['ID', 'Text Preview', 'Sentiment', 'Confidence',
                           'Positive', 'Negative', 'Neutral',
                           'Dominant Emotion', 'Word Count', 'Char Count',
                           'Language', 'Grok Explanation', 'Created At'])
            for r in records:
                writer.writerow([
                    r.id, r.text_preview, r.sentiment, r.confidence,
                    r.positive_score, r.negative_score, r.neutral_score,
                    r.dominant_emotion, r.word_count, r.char_count,
                    r.language, r.grok_explanation or '',
                    r.created_at.isoformat() if r.created_at else ''
                ])
            response = app.response_class(
                response=output.getvalue(),
                mimetype='text/csv',
                headers={'Content-Disposition': 'attachment; filename=sentimentsense_export.csv'}
            )
            return response

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/history/<int:record_id>', methods=['DELETE'])
def delete_history_record(record_id):
    """Delete a single history record."""
    try:
        record = AnalysisRecord.query.get(record_id)
        if not record:
            return jsonify({'error': 'Record not found'}), 404
        db.session.delete(record)
        db.session.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/history/clear', methods=['DELETE'])
def clear_history():
    """Clear all history."""
    try:
        session_id = request.args.get('session_id')
        if session_id:
            AnalysisRecord.query.filter_by(session_id=session_id).delete()
        else:
            AnalysisRecord.query.delete()
        db.session.commit()
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================
# URL Scraping (for batch analysis)
# ============================================================
@app.route('/api/scrape', methods=['POST'])
def scrape_url():
    """Scrape text content from a URL."""
    try:
        from bs4 import BeautifulSoup
        data = request.get_json()
        url = data.get('url', '')
        if not url:
            return jsonify({'error': 'No URL provided'}), 400

        resp = requests.get(url, timeout=10, headers={'User-Agent': 'Mozilla/5.0'})
        resp.raise_for_status()

        soup = BeautifulSoup(resp.content, 'html.parser')
        # Remove script/style
        for s in soup(['script', 'style']):
            s.decompose()

        text = soup.get_text(separator=' ', strip=True)
        return jsonify({'text': text[:5000]})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/grok/batch-summary', methods=['POST'])
def grok_batch_summary():
    """Generate executive summary for batch analysis results."""
    try:
        data = request.get_json()
        results = data.get('results', [])

        # Build summary input
        summary_input = {
            "total": len(results),
            "sentiments": {},
            "top_negative_themes": []
        }
        for r in results:
            s = r.get('sentiment', 'neutral')
            summary_input["sentiments"][s] = summary_input["sentiments"].get(s, 0) + 1

        system_prompt = (
            "You are an analytics AI. Provide a concise executive summary of batch sentiment analysis results. "
            "Include key themes in negative texts and actionable recommendations."
        )
        user_prompt = (
            f"Batch Analysis Results:\n"
            f"Total texts: {summary_input['total']}\n"
            f"Sentiment counts: {summary_input['sentiments']}\n\n"
            "Provide a 3-sentence executive summary with key themes and recommendations."
        )

        explanation = call_grok(user_prompt, system_prompt=system_prompt, max_tokens=300)
        return jsonify({'summary': explanation})
    except Exception as e:
        print(f"Grok batch summary error: {e}")
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)
