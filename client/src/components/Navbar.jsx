import { Link, useLocation } from 'react-router-dom'
import { Brain, House, History, Layers, Zap, Info } from 'lucide-react'

const navItems = [
  { path: '/', label: 'Home', icon: House },
  { path: '/history', label: 'History', icon: History },
  { path: '/batch', label: 'Batch Analysis', icon: Layers },
  { path: '/live', label: 'Live Demo', icon: Zap },
  { path: '/about', label: 'About', icon: Info },
]

export default function Navbar() {
  const location = useLocation()

  return (
    <nav className="sticky top-0 z-50 border-b border-white/8 bg-slate-950/55 shadow-[0_20px_40px_rgba(2,6,23,0.28)] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <Brain className="h-8 w-8 text-indigo-300" />
            <div className="leading-tight">
              <span className="block bg-gradient-to-r from-slate-100 via-indigo-200 to-fuchsia-200 bg-clip-text text-xl font-bold text-transparent">
                SentimentSense
              </span>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">
                Emotion Intelligence
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1 overflow-x-auto md:overflow-visible">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  location.pathname === item.path
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/6 hover:text-white'
                }`}
              >
                <item.icon className="mr-1 inline h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}
