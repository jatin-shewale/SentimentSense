import { useState } from 'react'
import { analyzeBatch, scrapeUrl, getBatchSummary } from '../services/api'
import { FaEdit, FaFileCsv, FaLink, FaChartBar, FaRobot } from 'react-icons/fa'

export default function BatchAnalysis() {
  const [texts, setTexts] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState(null)
  const [batchSummary, setBatchSummary] = useState('')
  const [loadingBatchSummary, setLoadingBatchSummary] = useState(false)
  const [activeTab, setActiveTab] = useState('manual')

  const handleAnalyze = async () => {
    const textArray = texts.split('\n').filter(t => t.trim().length > 0)
    if (textArray.length === 0) return alert('Enter at least one text')
    if (textArray.length > 50) return alert('Maximum 50 texts')

    setLoading(true)
    try {
      const res = await analyzeBatch(textArray)
      setResults(res.data.results)
      setSummary(res.data.summary)
    } catch (err) {
      alert(err.response?.data?.error || 'Batch analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return alert('File too large (max 2MB)')

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target.result
      const lines = content.split('\n').map(l => l.trim()).filter(l => l.length > 0)
      const texts = lines.map(line => {
        if (line.includes(',')) {
          const parts = line.split(',')
          return parts[0].replace(/"/g, '').trim()
        }
        return line
      }).filter(t => t.length > 0)
      setTexts(texts.join('\n'))
      setActiveTab('manual')
    }
    reader.readAsText(file)
  }

  const handleScrape = async () => {
    const url = prompt('Enter URL to scrape:')
    if (!url) return
    try {
      const res = await scrapeUrl(url)
      setTexts(res.data.text.substring(0, 5000))
      setActiveTab('manual')
    } catch (err) {
      alert('Failed to scrape URL')
    }
  }

  const handleBatchSummary = async () => {
    if (!results) return
    setLoadingBatchSummary(true)
    try {
      const res = await getBatchSummary(results)
      setBatchSummary(res.data?.summary || 'No summary available')
    } catch (err) {
      alert('Failed to generate summary')
    } finally {
      setLoadingBatchSummary(false)
    }
  }

  const sentimentColorMap = {
    positive: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    negative: 'bg-red-100 text-red-800 border-red-300',
    neutral: 'bg-slate-100 text-slate-800 border-slate-300',
  }

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-2">Batch Analysis</h1>
      <p className="text-[var(--color-text-secondary)] mb-8">
        Analyze multiple texts at once (max 50)
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { key: 'manual', label: 'Manual Entry', icon: FaEdit },
          { key: 'csv', label: 'CSV Upload', icon: FaFileCsv },
          { key: 'url', label: 'URL Scrape', icon: FaLink },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
              activeTab === tab.key
                ? 'bg-[var(--color-primary)] text-white'
                : 'bg-white border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-gray-50'
            }`}
          >
            <tab.icon />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Manual Entry */}
      {activeTab === 'manual' && (
        <div>
          <textarea
            value={texts}
            onChange={(e) => setTexts(e.target.value)}
            placeholder="Enter one text per line..."
            className="w-full min-h-[200px] p-4 border border-[var(--color-border)] rounded-xl focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
            rows={8}
          />
          <p className="text-sm text-[var(--color-text-secondary)] mt-2">
            {texts.split('\n').filter(t => t.trim()).length} texts entered
          </p>
        </div>
      )}

      {/* CSV Upload */}
      {activeTab === 'csv' && (
        <div className="border-2 border-dashed border-[var(--color-border)] rounded-xl p-12 text-center">
          <p className="text-[var(--color-text-secondary)] mb-4">
            <FaFileCsv className="inline text-2xl mb-2" /><br />
            Drag & drop a CSV file here, or click to browse
          </p>
          <input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" id="csv-upload" />
          <label
            htmlFor="csv-upload"
            className="px-6 py-3 bg-[var(--color-primary)] text-white rounded-lg cursor-pointer hover:opacity-90 inline-block"
          >
            Choose File
          </label>
          <p className="text-xs text-[var(--color-text-secondary)] mt-2">Max 2MB, .csv or .txt</p>
        </div>
      )}

      {/* URL Scrape */}
      {activeTab === 'url' && (
        <div className="text-center">
          <button
            onClick={handleScrape}
            className="px-6 py-3 bg-[var(--color-secondary)] text-white rounded-lg hover:opacity-90 flex items-center gap-2 mx-auto"
          >
            <FaLink /> Scrape URL
          </button>
        </div>
      )}

      {/* Analyze Button */}
      <div className="mt-6">
        <button
          onClick={handleAnalyze}
          disabled={loading || !texts.trim()}
          className="px-8 py-3 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] text-white font-semibold rounded-xl disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              </svg>
              Analyzing...
            </>
          ) : (
            `Analyze All (${texts.split('\n').filter(t => t.trim()).length} texts)`
          )}
        </button>
      </div>

      {/* Results */}
      {results && (
        <div className="mt-8">
          {/* Summary */}
          {summary && (
            <div className="p-4 bg-white border border-[var(--color-border)] rounded-xl mb-6">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <FaChartBar className="text-[var(--color-primary)]" /> Summary
              </h3>
              <div className="flex gap-4">
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm">
                  Positive: {summary.positive}
                </span>
                <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                  Negative: {summary.negative}
                </span>
                <span className="px-3 py-1 bg-slate-100 text-slate-800 rounded-full text-sm">
                  Neutral: {summary.neutral}
                </span>
              </div>
            </div>
          )}

          {/* Grok Batch Summary Button */}
          <div className="mb-6">
            <button
              onClick={handleBatchSummary}
              disabled={loadingBatchSummary || !results}
              className="px-6 py-3 bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-accent)] text-white font-medium rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <FaRobot /> {loadingBatchSummary ? 'Generating summary...' : 'Summarize All with Grok'}
            </button>
            {batchSummary && (
              <div className="mt-4 p-4 bg-[var(--color-primary-light)] rounded-xl">
                <h4 className="font-semibold text-[var(--color-primary)] mb-2 flex items-center gap-2">
                  <FaRobot /> Executive Summary
                </h4>
                <p className="text-sm text-[var(--color-text-primary)] whitespace-pre-wrap">{batchSummary}</p>
              </div>
            )}
          </div>

          {/* Results Table */}
          <div className="bg-white border border-[var(--color-border)] rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">Text Preview</th>
                  <th className="px-4 py-3 text-left">Sentiment</th>
                  <th className="px-4 py-3 text-left">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={i} className="border-t border-[var(--color-border)] hover:bg-gray-50">
                    <td className="px-4 py-3">{i + 1}</td>
                    <td className="px-4 py-3 max-w-xs truncate">{r.text}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs capitalize ${
                        sentimentColorMap[r.sentiment] || sentimentColorMap.neutral
                      }`}>
                        {r.sentiment}
                      </span>
                    </td>
                    <td className="px-4 py-3">{(r.confidence * 100).toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
