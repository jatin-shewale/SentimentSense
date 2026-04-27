import { useState, useEffect, useCallback } from 'react'
import { analyzeText } from '../services/api'
import { getSentimentColor, sentimentGradient } from '../utils/colors'

export default function LiveDemo() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [debouncedText, setDebouncedText] = useState('')

  // Debounce
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedText(text), 500)
    return () => clearTimeout(timer)
  }, [text])

  useEffect(() => {
    if (debouncedText.trim().length < 3) {
      setResult(null)
      return
    }
    let cancelled = false
    const analyze = async () => {
      try {
        const res = await analyzeText(debouncedText)
        if (!cancelled) setResult(res.data)
      } catch (err) {
        console.error(err)
      }
    }
    analyze()
    return () => { cancelled = true }
  }, [debouncedText])

  const sentiment = result?.sentiment || 'neutral'
  const confidence = result?.confidence || 0
  const color = getSentimentColor(sentiment)
  const gradient = sentimentGradient[sentiment] || 'from-slate-500 to-gray-400'

  // Calculate gauge position: -100 (negative) to +100 (positive)
  const gaugeValue = result
    ? (sentiment === 'positive' ? confidence : -confidence) * 100
    : 0

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Live Demo</h1>
      <p className="text-[var(--color-text-secondary)] mb-8">
        Type text below and see real-time sentiment analysis
      </p>

      {/* Text Input */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start typing to see live sentiment analysis..."
        className="w-full min-h-[150px] p-4 border border-[var(--color-border)] rounded-xl focus:ring-2 focus:ring-[var(--color-primary)] outline-none text-lg"
        rows={5}
      />

      {/* Sentiment Meter */}
      <div className="mt-8 p-6 bg-white border border-[var(--color-border)] rounded-2xl shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <span className="text-red-500 font-medium">Negative</span>
          <div className="flex-1 mx-4 h-4 bg-gradient-to-r from-red-500 via-gray-300 to-emerald-500 rounded-full relative">
            <div
              className="absolute top-1/2 -translate-y-1/2 w-6 h-6 bg-white border-4 rounded-full shadow-md transition-all duration-300"
              style={{
                left: `${50 + gaugeValue / 2}%`,
                borderColor: color,
                transform: `translate(-50%, -50%)`
              }}
            />
          </div>
          <span className="text-emerald-500 font-medium">Positive</span>
        </div>

        {/* Result Display */}
        {result ? (
          <div className={`text-center p-4 bg-gradient-to-r ${gradient} rounded-xl text-white`}>
            <p className="text-sm opacity-90 mb-1">Sentiment</p>
            <p className="text-3xl font-bold capitalize">{sentiment}</p>
            <p className="text-2xl font-bold mt-2">{(confidence * 100).toFixed(1)}%</p>
          </div>
        ) : (
          <p className="text-center text-[var(--color-text-secondary)] py-4">
            {text.length > 2 ? 'Analyzing...' : 'Type at least 3 characters...'}
          </p>
        )}
      </div>
    </div>
  )
}
