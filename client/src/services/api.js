import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export default api

// Analyze single text
export const analyzeText = (text) => api.post('/analyze', { text })

// Batch analyze
export const analyzeBatch = (texts) => api.post('/analyze/batch', { texts })

// Get Grok explanation
export const getGrokExplanation = (data) => api.post('/grok/explain', data)

// Grok chat
export const sendChatMessage = (messages) => api.post('/grok/chat', { messages })

// Improve text
export const improveText = (text, targetSentiment) =>
  api.post('/grok/improve-text', { text, target_sentiment: targetSentiment })

// Get history
export const getHistory = (params) => api.get('/history', { params })

// Get stats
export const getStats = () => api.get('/stats')

// Delete record
export const deleteRecord = (id) => api.delete(`/history/${id}`)

// Clear history
export const clearHistory = (sessionId) =>
  api.delete('/history/clear', { params: { session_id: sessionId } })

// Export
export const exportHistory = (format = 'csv') =>
  api.get(`/history/export?format=${format}`, { responseType: 'blob' })

// Scrape URL
export const scrapeUrl = (url) => api.post('/scrape', { url })

// Batch summary via Grok
export const getBatchSummary = (results) => api.post('/grok/batch-summary', { results })

// Health check
export const healthCheck = () => api.get('/health')
