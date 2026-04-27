import { useState, useRef } from 'react'
import { FaStar, FaFrown, FaNewspaper } from 'react-icons/fa'
import { Sparkles, Eraser, ArrowRight } from 'lucide-react'
import { analyzeText } from '../services/api'

const SAMPLE_TEXTS = {
  positive: 'I absolutely love this product! The quality is amazing and it exceeded all my expectations. Highly recommended!',
  negative: 'This is the worst experience I\'ve ever had. The product broke after two days and customer service was terrible.',
  neutral: 'The company announced new features for their product line today. The update will be available next month.',
}

export default function TextInput({ onResult, loading, setLoading }) {
  const [text, setText] = useState('')
  const [charCount, setCharCount] = useState(0)
  const maxChars = 5000
  const textareaRef = useRef(null)

  const handleTextChange = (e) => {
    const newText = e.target.value
    if (newText.length <= maxChars) {
      setText(newText)
      setCharCount(newText.length)
    }
  }

  const handleAnalyze = async () => {
    if (!text.trim()) return
    setLoading(true)
    try {
      const res = await analyzeText(text)
      onResult(res.data)
    } catch (err) {
      console.error('Analyze error:', err)
      alert(err.response?.data?.error || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const loadSample = (type) => {
    setText(SAMPLE_TEXTS[type])
    setCharCount(SAMPLE_TEXTS[type].length)
    textareaRef.current?.focus()
  }

  const clearText = () => {
    setText('')
    setCharCount(0)
    textareaRef.current?.focus()
  }

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0

  return (
    <div className="mx-auto max-w-4xl overflow-hidden rounded-[2rem] border border-white/12 bg-[linear-gradient(145deg,rgba(15,23,42,0.88),rgba(30,41,59,0.68))] shadow-[0_30px_90px_rgba(2,6,23,0.28)] backdrop-blur-xl">
      <div className="border-b border-white/8 px-5 py-5 md:px-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/8 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
              <Sparkles className="h-3.5 w-3.5" />
              Analyzer Workspace
            </div>
            <h3 className="text-xl font-bold text-white md:text-2xl">Paste text and analyze sentiment instantly</h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Drop in customer feedback, comments, survey answers, or article excerpts to get sentiment, confidence, and emotion signals in one clean workspace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
            <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1">
              {wordCount} words
            </span>
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-cyan-200">
              English
            </span>
            <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1">
              {charCount} / {maxChars}
            </span>
          </div>
        </div>
      </div>

      <div className="p-5 md:p-6">
        <div className="relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-slate-950/55 p-3 shadow-inner">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_70%)]" />
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            placeholder="Type or paste text here to analyze sentiment..."
            className="relative min-h-[250px] w-full resize-y rounded-[1.2rem] border border-white/10 bg-slate-900/72 p-5 text-base text-[var(--color-text-primary)] shadow-sm outline-none transition focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-400/25 md:text-lg"
            rows={8}
          />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="self-center text-sm text-[var(--color-text-secondary)]">Quick samples:</span>
          <button
            onClick={() => loadSample('positive')}
            className="flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200 transition-colors hover:bg-emerald-400/18"
          >
            <FaStar /> Product Review
          </button>
          <button
            onClick={() => loadSample('negative')}
            className="flex items-center gap-1 rounded-full border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-200 transition-colors hover:bg-rose-400/18"
          >
            <FaFrown /> Complaint
          </button>
          <button
            onClick={() => loadSample('neutral')}
            className="flex items-center gap-1 rounded-full border border-slate-300/16 bg-slate-300/8 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-300/14"
          >
            <FaNewspaper /> News Article
          </button>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={handleAnalyze}
            disabled={loading || !text.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-pink-400 px-8 py-3 text-lg font-semibold text-slate-950 shadow-[0_18px_40px_rgba(56,189,248,0.2)] transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Analyzing...
              </>
            ) : (
              <>
                Analyze Sentiment
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={clearText}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/6 px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10"
            >
              <Eraser className="h-4 w-4" />
              Clear Text
            </button>
            <a
              href="/batch"
              className="rounded-2xl border border-white/12 bg-white/6 px-6 py-3 text-center font-medium text-white transition-colors hover:bg-white/10"
            >
              Batch Mode
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
