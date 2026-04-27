"""
Grok AI API client for SentimentSense.
"""
import os
import requests


GROK_API_KEY = os.environ.get('GROK_API_KEY', '')
GROK_MODEL = 'grok-3-latest'
GROK_BASE_URL = 'https://api.x.ai/v1'


def call_grok_api(messages, system_prompt="You are an expert NLP analyst.",
                  max_tokens=500, temperature=0.7):
    """
    Call Grok API with messages and system prompt.
    Returns the response text, or None on failure.
    """
    if not GROK_API_KEY:
        return None

    try:
        response = requests.post(
            f'{GROK_BASE_URL}/chat/completions',
            headers={
                'Authorization': f'Bearer {GROK_API_KEY}',
                'Content-Type': 'application/json'
            },
            json={
                'model': GROK_MODEL,
                'max_tokens': max_tokens,
                'temperature': temperature,
                'messages': [
                    {'role': 'system', 'content': system_prompt},
                    *messages
                ]
            },
            timeout=20
        )
        response.raise_for_status()
        return response.json()['choices'][0]['message']['content']
    except Exception as e:
        print(f"Grok API error: {e}")
        return None


def get_sentiment_explanation(text, sentiment, confidence, emotions):
    """Get Grok explanation for a sentiment analysis result."""
    system_prompt = (
        "You are an expert computational linguist and NLP analyst. "
        "Analyze text sentiment results clearly and insightfully. "
        "Format your response as exactly 3 labeled sections."
    )
    emotion_str = ', '.join([f"{k} {v*100:.1f}%" for k, v in emotions.items()])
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
    return call_grok_api(
        [{'role': 'user', 'content': user_prompt}],
        system_prompt=system_prompt,
        max_tokens=400
    )


def get_chat_response(messages):
    """Handle chat messages for SentimentBot."""
    system_prompt = (
        "You are SentimentBot, an AI assistant specialized in NLP and text analysis for SentimentSense. "
        "You help users understand: "
        "What their sentiment scores mean, how the ML model works (TF-IDF + Logistic Regression), "
        "tips to write more positive/effective text, what specific emotions indicate, "
        "how to interpret confidence scores, and the difference between sentiment and emotion. "
        "Keep answers under 3 sentences. Be friendly and educational."
    )
    return call_grok_api(
        messages,
        system_prompt=system_prompt,
        max_tokens=300,
        temperature=0.7
    )


def get_text_improvement(original_text, target_sentiment):
    """Rewrite text to have a target sentiment."""
    system_prompt = (
        "You are a writing assistant. Rewrite the given text to have a more "
        f"{target_sentiment} tone while preserving the core meaning. "
        "Output ONLY the rewritten text, nothing else."
    )
    user_prompt = f"Rewrite this text to be more {target_sentiment}:\n\n{original_text}"
    return call_grok_api(
        [{'role': 'user', 'content': user_prompt}],
        system_prompt=system_prompt,
        max_tokens=300,
        temperature=0.8
    )


def get_batch_summary(results):
    """Generate executive summary for batch analysis results."""
    system_prompt = (
        "You are an analytics AI. Provide a concise executive summary of batch sentiment analysis results. "
        "Include key themes in negative texts and actionable recommendations."
    )
    summary_input = {
        "total": len(results),
        "sentiments": {},
        "top_negative_themes": []
    }
    for r in results:
        s = r.get('sentiment', 'neutral')
        summary_input["sentiments"][s] = summary_input["sentiments"].get(s, 0) + 1

    user_prompt = (
        f"Batch Analysis Results:\n"
        f"Total texts: {summary_input['total']}\n"
        f"Sentiment counts: {summary_input['sentiments']}\n\n"
        "Provide a 3-sentence executive summary with key themes and recommendations."
    )
    return call_grok_api(
        [{'role': 'user', 'content': user_prompt}],
        system_prompt=system_prompt,
        max_tokens=300
    )
