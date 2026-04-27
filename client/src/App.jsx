import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import SentimentBot from './components/SentimentBot'
import FloatingLines from './components/FloatingLines'
import Home from './pages/Home'
import History from './pages/History'
import BatchAnalysis from './pages/BatchAnalysis'
import LiveDemo from './pages/LiveDemo'
import About from './pages/About'

function App() {
  return (
    <div className="app-shell relative min-h-screen overflow-x-hidden bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#191c3a_0%,#0b1120_42%,#020617_100%)]" />
        <div className="absolute inset-0 opacity-45">
          <FloatingLines
            enabledWaves={['top', 'middle', 'bottom']}
            lineCount={[14, 18, 22]}
            lineDistance={[8, 6, 4]}
            bendRadius={4.2}
            bendStrength={-0.22}
            interactive={false}
            parallax={false}
            animationSpeed={0.8}
            linesGradient={['#2b3f63', '#474fa8', '#6c3d72']}
            mixBlendMode="soft-light"
          />
        </div>
        <div className="absolute left-[-12%] top-[-12%] h-[28rem] w-[28rem] rounded-full bg-indigo-500/6 blur-3xl" />
        <div className="absolute bottom-[-16%] right-[-10%] h-[30rem] w-[30rem] rounded-full bg-fuchsia-500/5 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(2,6,23,0.22),rgba(2,6,23,0.52))]" />
      </div>

      <div className="relative z-10">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/history" element={<History />} />
            <Route path="/batch" element={<BatchAnalysis />} />
            <Route path="/live" element={<LiveDemo />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <SentimentBot />
      </div>
    </div>
  )
}

export default App
