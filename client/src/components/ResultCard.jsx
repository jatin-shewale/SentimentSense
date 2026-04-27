import { motion } from 'framer-motion'
import { FaCheckCircle, FaTimesCircle, FaMinusCircle, FaLightbulb } from 'react-icons/fa'
import { sentimentColors, sentimentGradient, emotionColors, emotionLabel } from '../utils/colors'

const sentimentIcons = {
  positive: FaCheckCircle,
  negative: FaTimesCircle,
  neutral: FaMinusCircle,
}

export default function ResultCard({ result, onGetExplanation, explanation, loadingExplanation }) {
  if (!result) return null

  const { sentiment, confidence, scores, emotions, dominant_emotion, word_count, char_count } = result
  const gradient = sentimentGradient[sentiment] || 'from-slate-500 to-gray-400'
  const SentimentIcon = sentimentIcons[sentiment] || FaMinusCircle
  const sentimentLabel = sentiment?.charAt(0).toUpperCase() + sentiment?.slice(1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="overflow-hidden rounded-[1.8rem] border border-white/10 bg-slate-950/48 shadow-lg"
    >
      <div className={`bg-gradient-to-r ${gradient} p-6 text-white`}>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-1 text-sm uppercase tracking-[0.16em] opacity-90">Sentiment</p>
            <h2 className="flex items-center gap-2 text-3xl font-bold md:text-4xl">
              <SentimentIcon /> {sentimentLabel}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 md:text-right">
            <div className="rounded-2xl bg-black/10 px-4 py-3 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.14em] opacity-80">Confidence</p>
              <p className="mt-1 text-2xl font-bold">{(confidence * 100).toFixed(1)}%</p>
            </div>
            <div className="rounded-2xl bg-black/10 px-4 py-3 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.14em] opacity-80">Language</p>
              <p className="mt-1 text-2xl font-bold">EN</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-6">
        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-slate-300">Score Breakdown</h3>
          <div className="space-y-4">
            {['positive', 'negative', 'neutral'].map((key, i) => (
              <motion.div
                key={key}
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 1, delay: i * 0.2, ease: 'easeOut' }}
                className="flex items-center gap-3"
              >
                <span className="w-20 text-sm font-medium capitalize" style={{ color: sentimentColors[key] }}>
                  {key}
                </span>
                <div className="h-4 flex-1 overflow-hidden rounded-full bg-white/8">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(scores[key] || 0) * 100}%` }}
                    transition={{ duration: 1.5, delay: 0.5 + i * 0.2 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: sentimentColors[key] }}
                  />
                </div>
                <span className="w-14 text-right font-mono text-sm" style={{ color: sentimentColors[key] }}>
                  {((scores[key] || 0) * 100).toFixed(0)}%
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {emotions && (
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-slate-300">Emotion Analysis</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(emotions).map(([emotion, score], i) => (
                <motion.div
                  key={emotion}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  className={`rounded-2xl border p-4 transition-all ${
                    emotion === dominant_emotion ? 'ring-2 ring-offset-0' : ''
                  }`}
                  style={{
                    borderColor: emotion === dominant_emotion ? emotionColors[emotion] : 'rgba(255,255,255,0.1)',
                    backgroundColor: emotion === dominant_emotion ? `${emotionColors[emotion]}18` : 'rgba(255,255,255,0.03)',
                  }}
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold uppercase tracking-[0.12em]" style={{ color: emotionColors[emotion] }}>
                      {emotionLabel[emotion] || emotion}
                    </span>
                    <span className="font-mono text-xs" style={{ color: emotionColors[emotion] }}>
                      {(score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${score * 100}%`,
                        backgroundColor: emotionColors[emotion]
                      }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-3 border-t border-white/8 pt-5 text-sm text-slate-300 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/4 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Word Count</p>
            <p className="mt-1 text-lg font-semibold text-white">{word_count}</p>
          </div>
          <div className="rounded-2xl bg-white/4 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Character Count</p>
            <p className="mt-1 text-lg font-semibold text-white">{char_count}</p>
          </div>
          <div className="rounded-2xl bg-white/4 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Top Emotion</p>
            <p className="mt-1 text-lg font-semibold text-white">{dominant_emotion || 'N/A'}</p>
          </div>
        </div>
      </div>

      {onGetExplanation && (
        <div className="border-t border-white/8 p-6">
          {explanation ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="rounded-2xl border border-white/8 bg-[var(--color-primary-light)] p-4"
            >
              <h4 className="mb-2 flex items-center gap-2 font-semibold text-[var(--color-primary)]">
                <FaLightbulb /> Deep AI Analysis - Powered by Grok
              </h4>
              <div className="whitespace-pre-wrap text-sm leading-7 text-[var(--color-text-primary)]">{explanation}</div>
            </motion.div>
          ) : (
            <button
              onClick={onGetExplanation}
              disabled={loadingExplanation}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-accent)] py-3 font-medium text-white transition-all hover:shadow-lg disabled:opacity-50"
            >
              {loadingExplanation ? 'Getting AI explanation...' : <><FaLightbulb /> Get Grok AI Explanation</>}
            </button>
          )}
        </div>
      )}
    </motion.div>
  )
}
