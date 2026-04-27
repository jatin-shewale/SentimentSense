// Sentiment colors
export const sentimentColors = {
  positive: '#10b981',
  negative: '#ef4444',
  neutral: '#94a3b8',
}

export const sentimentBg = {
  positive: 'bg-emerald-50 border-emerald-200',
  negative: 'bg-red-50 border-red-200',
  neutral: 'bg-slate-50 border-slate-200',
}

export const sentimentGradient = {
  positive: 'from-emerald-500 to-green-400',
  negative: 'from-red-500 to-rose-400',
  neutral: 'from-slate-500 to-gray-400',
}

// Emotion colors
export const emotionColors = {
  joy: '#f59e0b',
  sadness: '#3b82f6',
  anger: '#ef4444',
  fear: '#8b5cf6',
  surprise: '#06b6d4',
  disgust: '#84cc16',
}

export const emotionEmoji = {
  joy: '😊',
  sadness: '😢',
  anger: '😠',
  fear: '😨',
  surprise: '😲',
  disgust: '🤢',
}

export const emotionLabel = {
  joy: 'Joy',
  sadness: 'Sadness',
  anger: 'Anger',
  fear: 'Fear',
  surprise: 'Surprise',
  disgust: 'Disgust',
}

export const getSentimentColor = (sentiment) => sentimentColors[sentiment] || '#94a3b8'
export const getEmotionColor = (emotion) => emotionColors[emotion] || '#94a3b8'
