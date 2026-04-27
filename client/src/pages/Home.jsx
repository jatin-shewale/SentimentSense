import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import TextInput from '../components/TextInput'
import ResultCard from '../components/ResultCard'
import KeyPhrases from '../components/KeyPhrases'
import { getGrokExplanation } from '../services/api'

export default function Home() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [explanation, setExplanation] = useState('')
  const [loadingExplanation, setLoadingExplanation] = useState(false)
  const analyzerRef = useRef(null)

  useEffect(() => {
    if (window.location.hash === '#analyzer') {
      analyzerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  const handleResult = (data) => {
    setResult(data)
    setExplanation('')
  }

  const handleGetExplanation = async () => {
    if (!result) return
    setLoadingExplanation(true)
    try {
      const res = await getGrokExplanation({
        text: result.text,
        sentiment: result.sentiment,
        confidence: result.confidence,
        emotions: result.emotions,
        analysis_id: result.id,
      })
      setExplanation(res.data?.explanation || 'No explanation available')
    } catch (err) {
      console.error('Grok explanation error:', err)
      setExplanation('Failed to get AI explanation.')
    } finally {
      setLoadingExplanation(false)
    }
  }

  const scrollToAnalyzer = () => {
    analyzerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.history.replaceState(null, '', '#analyzer')
  }

  return (
    <div className="mx-auto max-w-5xl">
      <section className="rounded-[2rem] border border-white/12 bg-[linear-gradient(145deg,rgba(15,23,42,0.58),rgba(30,41,59,0.32))] px-6 py-12 text-center shadow-[0_30px_80px_rgba(2,6,23,0.34)] backdrop-blur-lg md:px-10 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-3xl"
        >
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-slate-900/40 px-4 py-1 text-sm font-medium uppercase tracking-[0.2em] text-cyan-100">
            <Sparkles className="h-4 w-4" />
            SentimentSense Platform
          </span>
          <h1 className="text-4xl font-extrabold leading-tight text-white md:text-6xl">
            Read the mood
            <span className="block bg-gradient-to-r from-cyan-300 via-indigo-200 to-pink-300 bg-clip-text text-transparent">
              behind every line
            </span>
          </h1>
          <p className="mt-5 text-sm leading-7 text-slate-300 md:text-base">
            Paste text, analyze tone, and review confidence plus emotion signals in a cleaner single-flow workspace.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              onClick={scrollToAnalyzer}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3 font-semibold text-slate-950 shadow-[0_18px_40px_rgba(56,189,248,0.28)] transition-transform hover:-translate-y-0.5"
            >
              Start Analyzing
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="/batch"
              className="inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/6 px-6 py-3 font-medium text-white transition-colors hover:bg-white/10"
            >
              Open Batch Analysis
            </a>
          </div>
        </motion.div>
      </section>

      <section
        id="analyzer"
        ref={analyzerRef}
        className="scroll-mt-24 mt-10 rounded-[2rem] border border-white/12 bg-[linear-gradient(150deg,rgba(15,23,42,0.78),rgba(15,23,42,0.56))] px-4 py-5 shadow-[0_30px_80px_rgba(2,6,23,0.34)] backdrop-blur-xl md:px-6 md:py-6"
      >
        <TextInput onResult={handleResult} loading={loading} setLoading={setLoading} />
      </section>

      {loading && (
        <div className="mt-8 rounded-[1.8rem] border border-white/10 bg-slate-950/45 py-12 text-center shadow-[0_20px_60px_rgba(2,6,23,0.2)] backdrop-blur">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-b-2 border-[var(--color-primary)]" />
          <p className="mt-4 text-[var(--color-text-secondary)]">Analyzing with ML model...</p>
        </div>
      )}

      {result && !loading && (
        <section className="mt-8 space-y-5">
          <div className="rounded-[2rem] border border-white/12 bg-[linear-gradient(150deg,rgba(15,23,42,0.78),rgba(15,23,42,0.58))] p-1 shadow-[0_30px_80px_rgba(2,6,23,0.34)] backdrop-blur-xl">
            <ResultCard
              result={result}
              onGetExplanation={handleGetExplanation}
              explanation={explanation}
              loadingExplanation={loadingExplanation}
            />
          </div>
          <div className="rounded-[1.8rem] border border-white/10 bg-slate-950/45 px-5 py-5 shadow-[0_20px_60px_rgba(2,6,23,0.2)] backdrop-blur md:px-6">
            <KeyPhrases phrases={result.key_phrases} sentiment={result.sentiment} />
          </div>
        </section>
      )}
    </div>
  )
}
