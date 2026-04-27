# SentimentSense

SentimentSense is a full-stack sentiment analysis platform with a React frontend and a Flask backend. It analyzes text for:

- overall sentiment
- confidence scores
- emotion breakdown
- key phrase extraction
- batch analysis
- analytics history
- optional Grok-powered AI explanations

The frontend provides a polished dark UI with animated background effects, a single-text analyzer, batch workflows, history dashboards, and an about page. The backend serves machine learning predictions, stores analysis history in SQLite, and exposes REST APIs for the client.

## Features

- Single text sentiment analysis
  Analyze one text input and get sentiment, confidence, dominant emotion, and key phrases.

- Emotion detection
  Predicts core emotions such as joy, sadness, anger, fear, surprise, and disgust.

- Batch analysis
  Submit up to 50 texts at once and receive per-item results plus a summary count.

- History and analytics
  Stores analysis records in SQLite and exposes stats for charts and dashboards.

- Export support
  Export history as CSV or JSON.

- URL scraping
  Pull text content from a webpage and analyze it through the batch flow.

- Grok AI integration
  Generate explanations, summaries, chat responses, and text rewrites when a `GROK_API_KEY` is configured.

- Modern frontend
  Built with React, Vite, Tailwind CSS, Framer Motion, Recharts, and Three.js.

## Tech Stack

### Frontend

- React 19
- Vite
- Tailwind CSS 4
- React Router
- Axios
- Framer Motion
- Recharts
- Three.js
- Lucide React
- React Icons

### Backend

- Flask
- Flask-CORS
- Flask-SQLAlchemy
- SQLite
- scikit-learn
- NLTK
- pandas
- numpy
- requests
- BeautifulSoup4

### Machine Learning

- TF-IDF vectorization
- Logistic Regression for sentiment classification
- Logistic Regression for multi-class emotion classification
- NLTK `movie_reviews` corpus for sentiment model training
- GoEmotions or synthetic fallback data for emotion model training

## Project Structure

```text
Sentiment Analyzer/
|-- README.md
|-- client/
|   |-- package.json
|   |-- vite.config.js
|   |-- src/
|   |   |-- App.jsx
|   |   |-- index.css
|   |   |-- services/
|   |   |   `-- api.js
|   |   |-- components/
|   |   |-- pages/
|   |   `-- utils/
|   `-- public/
`-- server/
    |-- app.py
    |-- train_model.py
    |-- requirements.txt
    |-- models/
    |   |-- sentiment_model.pkl
    |   |-- emotion_model.pkl
    |   `-- emotion_vectorizer.pkl
    |-- instance/
    |   `-- sentimentsense.db
    `-- utils/
```

## How It Works

### 1. Frontend flow

The user enters text in the analyzer workspace. The frontend sends requests to the Flask backend through `/api` routes. Vite proxies these calls to the backend during development.

### 2. Backend processing

The backend:

- cleans and preprocesses text
- transforms it with TF-IDF
- predicts sentiment
- predicts emotion probabilities
- extracts key phrases from TF-IDF features
- stores the result in SQLite

### 3. Optional AI layer

If `GROK_API_KEY` is present, the backend can also:

- explain a sentiment result
- generate batch summaries
- power a chatbot
- rewrite text toward a target sentiment

## Core Pages

- `/`
  Landing page plus single-text analyzer workspace

- `/history`
  History list and analytics dashboard

- `/batch`
  Multi-text batch analysis, CSV import, URL scraping, and batch summary

- `/live`
  Live demo page

- `/about`
  Project overview page

## Backend API

Base URL during development:

```text
http://localhost:5000
```

Frontend proxy target:

```text
/api -> http://localhost:5000
```

### Health

- `GET /api/health`
  Returns service health and model load status.

### Analysis

- `POST /api/analyze`
  Analyze one text.

Request:

```json
{
  "text": "I love how smooth this product feels."
}
```

- `POST /api/analyze/batch`
  Analyze multiple texts.

Request:

```json
{
  "texts": [
    "This is amazing.",
    "This is disappointing."
  ]
}
```

### Grok AI

- `POST /api/grok/explain`
- `POST /api/grok/chat`
- `POST /api/grok/improve-text`
- `POST /api/grok/batch-summary`

These routes work best when `GROK_API_KEY` is configured.

### History and stats

- `GET /api/history`
- `GET /api/stats`
- `GET /api/history/export?format=csv`
- `GET /api/history/export?format=json`
- `DELETE /api/history/<record_id>`
- `DELETE /api/history/clear`

### Utilities

- `POST /api/scrape`
  Scrapes visible text content from a provided URL.

## Setup Instructions

## Prerequisites

- Node.js 18+ recommended
- npm
- Python 3.11+ or 3.12
- pip

## 1. Clone or open the project

Open the project root:

```bash
cd "d:\Sentiment Analyzer"
```

## 2. Setup the backend

Create and activate a virtual environment:

```bash
cd server
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run the backend:

```bash
python app.py
```

The backend starts on:

```text
http://localhost:5000
```

## 3. Setup the frontend

Open a second terminal:

```bash
cd client
npm install
```

Run the frontend:

```bash
npm run dev
```

The frontend starts on:

```text
http://localhost:5173
```

## 4. Open the app

Visit:

```text
http://localhost:5173
```

## Environment Variables

The backend reads:

- `GROK_API_KEY`

Example PowerShell session:

```powershell
$env:GROK_API_KEY="your_api_key_here"
python app.py
```

If this variable is not set:

- ML sentiment/emotion analysis still works
- Grok explanation and chat features may return empty or limited responses

## Training Models

Pretrained model files already exist in `server/models/`. If you need to retrain them:

```bash
cd server
python train_model.py
```

This script:

- downloads required NLTK resources
- trains the sentiment model from `movie_reviews`
- attempts to load GoEmotions data for emotion training
- falls back to synthetic emotion examples if external data is unavailable
- saves model artifacts into `server/models/`

Generated files:

- `models/sentiment_model.pkl`
- `models/emotion_model.pkl`
- `models/emotion_vectorizer.pkl`

## Frontend Scripts

From `client/`:

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## Backend Notes

- Database file: `server/instance/sentimentsense.db`
- CORS is enabled for common local Vite origins
- Flask runs in debug mode by default when started with `python app.py`

## What the UI Supports

- dark animated landing page
- single analyzer workspace
- quick sample loading
- sentiment results with charts and emotion bars
- key phrase chips
- history browsing and filtering
- analytics charts
- batch analysis and CSV upload
- AI explanations and summaries

## Sample Response Shape

`POST /api/analyze` returns a payload like:

```json
{
  "sentiment": "positive",
  "confidence": 0.91,
  "scores": {
    "positive": 0.91,
    "negative": 0.06,
    "neutral": 0.03
  },
  "emotions": {
    "joy": 0.68,
    "sadness": 0.04,
    "anger": 0.03,
    "fear": 0.06,
    "surprise": 0.12,
    "disgust": 0.07
  },
  "dominant_emotion": "joy",
  "word_count": 8,
  "char_count": 43,
  "key_phrases": ["love", "smooth", "product"],
  "id": 12
}
```

## Troubleshooting

### Models not loaded

If `/api/analyze` returns `503` or similar model errors:

- make sure the files exist in `server/models/`
- rerun `python train_model.py`
- restart the Flask server

### Frontend cannot reach backend

If the frontend shows request failures:

- confirm Flask is running on port `5000`
- confirm Vite is running on port `5173`
- check `client/vite.config.js` proxy settings

### NLTK resource errors

If NLTK corpora are missing:

- rerun `python train_model.py`
- or manually download required corpora in Python

### Grok features not responding

- confirm `GROK_API_KEY` is set
- restart the backend after setting it
- note that core ML analysis does not depend on Grok

## Future Improvements

- authentication and per-user history
- more robust language detection
- richer batch exports
- improved mobile navigation
- test suite for frontend and backend
- model evaluation reporting inside the UI

## License

This repository currently does not define a license file. Add one before public distribution if needed.
