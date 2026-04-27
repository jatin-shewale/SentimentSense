"""
Text preprocessing utilities for SentimentSense.
"""
import re
import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

# Download required NLTK data (quiet)
try:
    stopwords.words('english')
except LookupError:
    nltk.download('stopwords', quiet=True)
    nltk.download('wordnet', quiet=True)

_lemmatizer = WordNetLemmatizer()
_stop_words = set(stopwords.words('english'))


def preprocess_text(text):
    """Clean and preprocess text for ML model input."""
    text = str(text).lower()
    text = re.sub(r'http\S+|www\S+|@\w+|#\w+', '', text)
    text = re.sub(r'[^a-z\s\']', ' ', text)
    tokens = [word for word in text.split()
              if word not in _stop_words and len(word) > 2]
    tokens = [_lemmatizer.lemmatize(w) for w in tokens]
    return ' '.join(tokens)


def get_word_count(text):
    """Return word count of text."""
    return len(str(text).split())


def get_char_count(text):
    """Return character count of text."""
    return len(str(text))


def extract_key_phrases(text, vectorizer, top_n=5):
    """Extract top TF-IDF terms from text as key phrases."""
    try:
        tfidf = vectorizer.transform([preprocess_text(text)])
        feature_names = vectorizer.get_feature_names_out()
        sorted_indices = tfidf.data.argsort()[::-1]
        top_indices = sorted_indices[:top_n]
        phrases = [feature_names[i] for i in top_indices if tfidf[0, i] > 0]
        return phrases[:top_n]
    except Exception:
        return []
