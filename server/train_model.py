"""
SentimentSense - ML Model Training Script
Trains sentiment and emotion models using scikit-learn.
Run once: python train_model.py
"""

import nltk
import joblib
import re
import string
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score
from nltk.corpus import stopwords, movie_reviews
from nltk.stem import WordNetLemmatizer
import os

# Download required NLTK data
print("Downloading NLTK data...")
nltk.download('stopwords', quiet=True)
nltk.download('punkt', quiet=True)
nltk.download('wordnet', quiet=True)
nltk.download('movie_reviews', quiet=True)

# Create models directory if not exists
os.makedirs('models', exist_ok=True)

# Preprocessing function
def preprocess_text(text):
    text = str(text).lower()
    text = re.sub(r'http\S+|www\S+|@\w+|#\w+', '', text)
    text = re.sub(r'[^a-z\s\']', ' ', text)
    lemmatizer = WordNetLemmatizer()
    stop_words = set(stopwords.words('english'))
    tokens = [lemmatizer.lemmatize(w) for w in text.split()
              if w not in stop_words and len(w) > 2]
    return ' '.join(tokens)


# SENTIMENT MODEL TRAINING (using NLTK movie_reviews)

print("\n=== Training Sentiment Model ===")

# Load movie_reviews corpus
documents = []
for category in movie_reviews.categories():
    for fileid in movie_reviews.fileids(category):
        text = ' '.join(movie_reviews.words(fileid))
        documents.append((text, category))

print(f"Loaded {len(documents)} documents from movie_reviews")

# Prepare data
texts = [preprocess_text(doc[0]) for doc in documents]
labels = [1 if doc[1] == 'pos' else 0 for doc in documents]  # 1=positive, 0=negative

# Split
X_train, X_test, y_train, y_test = train_test_split(
    texts, labels, test_size=0.2, random_state=42, stratify=labels
)

# Build pipeline
sentiment_pipeline = Pipeline([
    ('tfidf', TfidfVectorizer(
        max_features=50000,
        ngram_range=(1, 2),
        min_df=2,
        max_df=0.95,
        sublinear_tf=True
    )),
    ('clf', LogisticRegression(
        C=5.0,
        max_iter=1000,
        solver='saga',
        n_jobs=-1
    ))
])

print("Training sentiment model...")
sentiment_pipeline.fit(X_train, y_train)

# Evaluate
y_pred = sentiment_pipeline.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"Sentiment Model Accuracy: {accuracy:.4f}")
print(classification_report(y_test, y_pred, target_names=['negative', 'positive']))

# Save sentiment model (pipeline includes vectorizer)
joblib.dump(sentiment_pipeline, 'models/sentiment_model.pkl')
print("Saved sentiment model to models/sentiment_model.pkl")


# EMOTION MODEL TRAINING (using GoEmotions dataset - simplified)

print("\n=== Training Emotion Model ===")

# Emotion mapping: GoEmotions 27 emotions -> 6 core emotions
EMOTION_MAP = {
    'joy': 'joy',
    'amusement': 'joy',
    'excitement': 'joy',
    'happiness': 'joy',
    'love': 'joy',
    'optimism': 'joy',
    'contentment': 'joy',
    'sadness': 'sadness',
    'grief': 'sadness',
    'disappointment': 'sadness',
    'despair': 'sadness',
    'anger': 'anger',
    'rage': 'anger',
    'annoyance': 'anger',
    'frustration': 'anger',
    'fear': 'fear',
    'nervousness': 'fear',
    'anxiety': 'fear',
    'terror': 'fear',
    'surprise': 'surprise',
    'confusion': 'surprise',
    'disgust': 'disgust',
    'disapproval': 'disgust',
    'remorse': 'sadness',
    'embarrassment': 'sadness',
    'shame': 'sadness',
    'guilt': 'sadness',
    'neutral': 'neutral',
}

# Try to load GoEmotions dataset
goemotions_url = "https://raw.githubusercontent.com/google-research/google-research/master/goemotions/data/goemotions_1.csv"
try:
    print("Downloading GoEmotions dataset...")
    df = pd.read_csv(goemotions_url, header=None,
                     names=['text', 'emotion1', 'emotion2', 'emotion3', 'emotion4', 'emotion5', 'emotion6', 'id', 'split'])
    # Map emotions to our 6 categories
    def map_emotion(row):
        for i in range(1, 7):
            emo = row[f'emotion{i}']
            if emo in EMOTION_MAP:
                return EMOTION_MAP[emo]
        return 'neutral'

    df['mapped_emotion'] = df.apply(map_emotion, axis=1)
    # Keep only rows with valid mapped emotions (exclude neutral for now)
    df = df[df['mapped_emotion'] != 'neutral']
    # For simplicity, take the first emotion
    emotion_texts = df['text'].tolist()
    emotion_labels = df['mapped_emotion'].tolist()
    print(f"Loaded {len(emotion_texts)} emotion samples from GoEmotions")
except Exception as e:
    print(f"Could not load GoEmotions: {e}")
    print("Using synthetic emotion dataset...")
    # Synthetic emotion dataset
    synthetic_data = {
        'joy': [
            "I am so happy today!", "This is wonderful news!", "I love this product!",
            "Amazing experience, would recommend!", "Feeling great about the results.",
            "Excited to start this new journey!", "What a fantastic day!",
        ],
        'sadness': [
            "I feel so depressed and lonely.", "This is a terrible situation.",
            "I'm heartbroken after hearing the news.", "Everything feels hopeless.",
            "Crying my eyes out right now.", "Such a disappointment.",
        ],
        'anger': [
            "I hate this stupid policy!", "This is absolutely outrageous!",
            "So angry about the decision.", "They lied to us again!",
            "Furious about the terrible service.", "This makes me so mad!",
        ],
        'fear': [
            "I'm scared of what might happen next.", "Terrified of the outcome.",
            "Anxiety is keeping me up at night.", "Fear of failure is overwhelming.",
            "I'm afraid to even try.", "This is absolutely frightening.",
        ],
        'surprise': [
            "Wow, I didn't see that coming!", "Shocked by the announcement!",
            "What a surprise party!", "I can't believe it happened!",
            "Amazing plot twist!", "Totally unexpected turn of events.",
        ],
        'disgust': [
            "This tastes absolutely revolting.", "I'm disgusted by their behavior.",
            "The smell is nauseating.", "Gross, I can't even look at it.",
            "Repulsive attitude from the staff.", "This is sickening.",
        ],
    }
    emotion_texts = []
    emotion_labels = []
    for emotion, examples in synthetic_data.items():
        emotion_texts.extend(examples)
        emotion_labels.extend([emotion] * len(examples))

# Preprocess emotion texts
emotion_texts_processed = [preprocess_text(t) for t in emotion_texts]

# Split emotion data
X_emo_train, X_emo_test, y_emo_train, y_emo_test = train_test_split(
    emotion_texts_processed, emotion_labels, test_size=0.2, random_state=42
)

# Build emotion pipeline (multi-class)
emotion_pipeline = Pipeline([
    ('tfidf', TfidfVectorizer(
        max_features=30000,
        ngram_range=(1, 2),
        min_df=2,
        max_df=0.95,
        sublinear_tf=True
    )),
    ('clf', LogisticRegression(
        C=5.0,
        max_iter=1000,
        solver='saga',
        n_jobs=-1,
        multi_class='multinomial'
    ))
])

print("Training emotion model...")
emotion_pipeline.fit(X_emo_train, y_emo_train)

# Evaluate
y_emo_pred = emotion_pipeline.predict(X_emo_test)
emo_accuracy = accuracy_score(y_emo_test, y_emo_pred)
print(f"Emotion Model Accuracy: {emo_accuracy:.4f}")
print(classification_report(y_emo_test, y_emo_pred))

# Save emotion model
joblib.dump(emotion_pipeline, 'models/emotion_model.pkl')
print("Saved emotion model to models/emotion_model.pkl")

# Also save the vectorizer separately (as per spec, but we can also load from pipeline)
# Extract vectorizer from pipeline
emotion_vectorizer = emotion_pipeline.named_steps['tfidf']
joblib.dump(emotion_vectorizer, 'models/emotion_vectorizer.pkl')
print("Saved emotion vectorizer to models/emotion_vectorizer.pkl")

print("\n✅ Training complete! Models saved in server/models/")
print(f"   Sentiment accuracy: {accuracy:.2%}")
print(f"   Emotion accuracy: {emo_accuracy:.2%}")
