"""
Export utilities for SentimentSense (CSV, JSON).
"""
import csv
import io
import json
from datetime import datetime


def export_records_to_csv(records):
    """Export analysis records to CSV string."""
    output = io.StringIO()
    writer = csv.writer(output)

    # Header
    writer.writerow([
        'ID', 'Text Preview', 'Sentiment', 'Confidence',
        'Positive Score', 'Negative Score', 'Neutral Score',
        'Dominant Emotion', 'Word Count', 'Char Count',
        'Language', 'Grok Explanation', 'Created At'
    ])

    # Rows
    for r in records:
        writer.writerow([
            r.id,
            r.text_preview,
            r.sentiment,
            r.confidence,
            r.positive_score,
            r.negative_score,
            r.neutral_score,
            r.dominant_emotion,
            r.word_count,
            r.char_count,
            r.language,
            r.grok_explanation or '',
            r.created_at.isoformat() if r.created_at else ''
        ])

    return output.getvalue()


def export_records_to_json(records):
    """Export analysis records to JSON string."""
    data = []
    for r in records:
        data.append({
            'id': r.id,
            'text_preview': r.text_preview,
            'text': r.text[:500] if len(r.text) > 500 else r.text,
            'sentiment': r.sentiment,
            'confidence': r.confidence,
            'scores': {
                'positive': r.positive_score,
                'negative': r.negative_score,
                'neutral': r.neutral_score,
            },
            'dominant_emotion': r.dominant_emotion,
            'emotions': json.loads(r.emotions_json) if r.emotions_json else {},
            'word_count': r.word_count,
            'char_count': r.char_count,
            'language': r.language,
            'grok_explanation': r.grok_explanation,
            'created_at': r.created_at.isoformat() if r.created_at else ''
        })
    return json.dumps(data, indent=2)
