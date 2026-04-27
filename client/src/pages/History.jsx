import { useState, useEffect } from 'react'
import { getHistory, getStats, deleteRecord, clearHistory } from '../services/api'
import StatCard from '../components/StatCard'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area, ResponsiveContainer
} from 'recharts'
import { FaChartBar, FaPercent, FaHashtag, FaCalendarDay, FaTrash, FaSearch, FaSync } from 'react-icons/fa'

const SENTIMENT_COLORS = { positive: '#10b981', negative: '#ef4444', neutral: '#94a3b8' }
const EMOTION_COLORS = { joy: '#f59e0b', sadness: '#3b82f6', anger: '#ef4444', fear: '#8b5cf6', surprise: '#06b6d4', disgust: '#84cc16' }

export default function History() {
  const [records, setRecords] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [limit, setLimit] = useState(20)
  const [offset, setOffset] = useState(0)
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')

  const fetchData = async () => {
    setLoading(true)
    try {
      const [histRes, statsRes] = await Promise.all([
        getHistory({ limit, offset, filter: filter === 'all' ? undefined : filter, search: search || undefined, sort }),
        getStats()
      ])
      setRecords(histRes.data.records || [])
      setTotal(histRes.data.total || 0)
      setStats(statsRes.data)
    } catch (err) {
      console.error('Fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [limit, offset, filter, sort])

  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return
    try {
      await deleteRecord(id)
      fetchData()
    } catch (err) {
      alert('Delete failed')
    }
  }

  const handleClearAll = async () => {
    if (!confirm('Clear all history? This cannot be undone.')) return
    try {
      await clearHistory()
      fetchData()
    } catch (err) {
      alert('Clear failed')
    }
  }

  // Prepare chart data
  const sentimentPieData = stats ? Object.entries(stats.sentiment_breakdown).map(([name, value]) => ({ name, value })) : []
  const emotionBarData = stats ? Object.entries(stats.emotion_breakdown).map(([name, value]) => ({ name, value })) : []
  const weeklyAreaData = stats?.weekly_trend || []

  // Confidence histogram
  const confidenceBins = [
    { range: '0-20%', min: 0, max: 0.2 },
    { range: '20-40%', min: 0.2, max: 0.4 },
    { range: '40-60%', min: 0.4, max: 0.6 },
    { range: '60-80%', min: 0.6, max: 0.8 },
    { range: '80-100%', min: 0.8, max: 1.01 },
  ]
  const confidenceHistData = confidenceBins.map(bin => ({
    range: bin.range,
    count: records.filter(r => r.confidence >= bin.min && r.confidence < bin.max).length
  }))

  const sentimentColorMap = {
    positive: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    negative: 'bg-red-100 text-red-800 border-red-300',
    neutral: 'bg-slate-100 text-slate-800 border-slate-300',
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Analysis History</h1>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Analyses" value={stats.total_analyses} icon={FaChartBar} />
          <StatCard title="Avg Confidence" value={`${(stats.avg_confidence * 100).toFixed(0)}%`} icon={FaPercent}
            color={stats.avg_confidence > 0.8 ? 'green' : stats.avg_confidence > 0.6 ? 'amber' : 'red'} />
          <StatCard title="Most Common" value={stats.most_analyzed_sentiment} icon={FaHashtag} />
          <StatCard title="Today" value={stats.analyses_today} icon={FaCalendarDay} />
        </div>
      )}

      {/* Charts Section */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Sentiment Donut */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-[var(--color-border)]">
            <h3 className="font-semibold mb-4">Sentiment Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={sentimentPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8">
                  {sentimentPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={SENTIMENT_COLORS[entry.name] || '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Emotion Bars */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-[var(--color-border)]">
            <h3 className="font-semibold mb-4">Emotion Breakdown</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={emotionBarData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6">
                  {emotionBarData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={EMOTION_COLORS[entry.name] || '#8b5cf6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Weekly Trend */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-[var(--color-border)]">
            <h3 className="font-semibold mb-4">Weekly Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={weeklyAreaData}>
                <defs>
                  <linearGradient id="colorPositive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorNegative" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#10b981" fill="url(#colorPositive)" name="Count" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Confidence Histogram */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-[var(--color-border)]">
            <h3 className="font-semibold mb-4">Confidence Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={confidenceHistData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" name="Count">
                  {confidenceHistData.map((entry, index) => {
                    const binIndex = confidenceBins.findIndex(b => b.range === entry.range)
                    const color = binIndex <= 1 ? '#ef4444' : binIndex <= 2 ? '#f59e0b' : '#10b981'
                    return <Cell key={`cell-${index}`} fill={color} />
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
          />
        </div>
        <div className="flex gap-1">
          {['all', 'positive', 'negative', 'neutral'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-sm capitalize ${
                filter === f
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-gray-100 text-[var(--color-text-secondary)] hover:bg-gray-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2 border border-[var(--color-border)] rounded-lg text-sm"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="highest_confidence">Highest Confidence</option>
          <option value="lowest_confidence">Lowest Confidence</option>
        </select>
        <button
          onClick={handleClearAll}
          className="ml-auto px-4 py-2 text-red-600 border border-red-300 rounded-lg text-sm hover:bg-red-50 flex items-center gap-1"
        >
          <FaTrash /> Clear All
        </button>
      </div>

      {/* Records */}
      {loading ? (
        <div className="text-center py-12 text-[var(--color-text-secondary)]">Loading...</div>
      ) : records.length === 0 ? (
        <div className="text-center py-12 text-[var(--color-text-secondary)]">
          No analysis records found.
        </div>
      ) : (
        <div className="space-y-4">
          {records.map(record => (
            <div key={record.id} className="p-4 bg-white border border-[var(--color-border)] rounded-xl hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm text-[var(--color-text-secondary)] mb-1">{record.text_preview}</p>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      record.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-800' :
                      record.sentiment === 'negative' ? 'bg-red-100 text-red-800' :
                      'bg-slate-100 text-slate-800'
                    }`}>
                      {record.sentiment}
                    </span>
                    <span className="text-sm text-[var(--color-text-secondary)]">
                      {(record.confidence * 100).toFixed(0)}% confidence
                    </span>
                    {record.dominant_emotion && (
                      <span className="text-xs px-2 py-1 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                        {record.dominant_emotion}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(record.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-center gap-4 mt-8">
        <button
          onClick={() => setOffset(Math.max(0, offset - limit))}
          disabled={offset === 0}
          className="px-4 py-2 border rounded-lg flex items-center gap-1 disabled:opacity-50"
        >
          <FaSync className="rotate-180" /> Previous
        </button>
        <span className="text-sm text-[var(--color-text-secondary)]">
          Page {Math.floor(offset / limit) + 1} of {Math.ceil(total / limit)}
        </span>
        <button
          onClick={() => setOffset(offset + limit)}
          disabled={offset + limit >= total}
          className="px-4 py-2 border rounded-lg flex items-center gap-1 disabled:opacity-50"
        >
          Next <FaSync />
        </button>
      </div>
    </div>
  )
}
