export default function StatCard({ title, value, icon, color = 'indigo' }) {
  const colorMap = {
    indigo: 'from-[var(--color-primary)] to-[var(--color-secondary)]',
    green: 'from-emerald-500 to-green-400',
    amber: 'from-amber-500 to-yellow-400',
    red: 'from-red-500 to-rose-400',
  }
  const gradient = colorMap[color] || colorMap.indigo

  return (
    <div className={`p-5 bg-gradient-to-br ${gradient} rounded-2xl text-white shadow-lg`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90 mb-1">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  )
}
