export default function KeyPhrases({ phrases, sentiment }) {
  if (!phrases || phrases.length === 0) return null

  const colorMap = {
    positive: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-200',
    negative: 'border-rose-400/20 bg-rose-400/10 text-rose-200',
    neutral: 'border-slate-300/14 bg-slate-300/8 text-slate-200',
  }
  const cls = colorMap[sentiment] || colorMap.neutral

  return (
    <div>
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-text-secondary)]">
        Key phrases detected
      </p>
      <div className="flex flex-wrap gap-2">
        {phrases.map((phrase, i) => (
          <span
            key={i}
            className={`rounded-full border px-3 py-1.5 text-sm ${cls}`}
            title="TF-IDF phrase match"
          >
            {phrase}
          </span>
        ))}
      </div>
    </div>
  )
}
