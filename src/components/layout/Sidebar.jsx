import { NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  SquaresFour, Timer, ChartLine, Leaf,
  WifiHigh, WifiSlash, Moon, Sun, ArrowLeft, TestTube,
} from '@phosphor-icons/react'
import { useApp } from '../../context/AppContext'
import { DEMO_MODE } from '../../services/espApi'

const NAV = [
  { to: '/dashboard', icon: SquaresFour, label: 'Dashboard' },
  { to: '/session',   icon: Timer,       label: 'Session'   },
  { to: '/history',   icon: ChartLine,   label: 'History'   },
]

export default function Sidebar() {
  const { darkMode, setDarkMode, deviceConnected, sessionRunning, stressScore, currentMood }
    = useApp()
  const navigate = useNavigate()

  const stressColor = {
    calm:        'bg-emotion-calm',
    focused:     'bg-emotion-focused',
    tired:       'bg-emotion-tired',
    anxious:     'bg-emotion-anxious',
    overwhelmed: 'bg-emotion-overwhelmed',
  }[currentMood] ?? 'bg-emotion-focused'

  return (
    <aside className="hidden md:flex md:flex-col w-[220px] flex-shrink-0 h-[100dvh]
                      bg-surface-card dark:bg-dark-card border-r border-ink/5 dark:border-white/5
                      px-3 py-5 z-20">

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-3 mb-8">
        <div className="w-8 h-8 rounded-xl bg-sage-400 flex items-center justify-center flex-shrink-0">
          <Leaf size={16} weight="fill" className="text-white" />
        </div>
        <span className="font-semibold text-[15px] tracking-tight text-ink dark:text-white">
          CarePal
        </span>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-0.5 flex-1">
        <p className="stat-label px-3 mb-2">Workspace</p>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `nav-item ${isActive ? 'active' : ''}`
          }>
            <Icon size={18} weight="duotone" />
            <span>{label}</span>
          </NavLink>
        ))}

        {/* Divider */}
        <div className="h-px bg-ink/5 dark:bg-dark-raised my-4 mx-3" />

        {/* Session indicator */}
        <AnimatePresence>
        {sessionRunning && (
          <motion.div
            key="session-pill"
            initial={{ opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{   opacity: 0, height: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="mx-1 mb-2 px-3 py-2.5 rounded-2xl bg-sage-50 dark:bg-sage-400/10 overflow-hidden"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
                className={`w-2 h-2 rounded-full ${stressColor}`}
              />
              <span className="text-xs font-medium text-ink dark:text-white tracking-tight">
                Session active
              </span>
            </div>
            <div className="text-[11px] text-ink-muted dark:text-white/30 capitalize">
              Feeling {currentMood} · Score {stressScore}/10
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </nav>

      {/* Bottom section */}
      <div className="flex flex-col gap-2">

        {/* Device / demo status */}
        <div className="px-3 py-2.5 rounded-2xl bg-surface-raised dark:bg-dark-raised">
          <div className="flex items-center gap-2 mb-0.5">
            {DEMO_MODE
              ? <TestTube size={14} className="text-amber-500" weight="fill" />
              : deviceConnected
              ? <WifiHigh  size={14} className="text-sage-400" weight="fill" />
              : <WifiSlash size={14} className="text-ink-muted" weight="fill" />
            }
            <span className="text-xs font-medium text-ink dark:text-white tracking-tight">
              {DEMO_MODE ? 'Demo mode' : deviceConnected ? 'Device connected' : 'No device'}
            </span>
          </div>
          <p className="text-[11px] text-ink-muted dark:text-white/30 pl-[22px]">
            {DEMO_MODE ? 'Simulated sensor data' : deviceConnected ? 'ESP32 · sensing active' : 'Check USB/WiFi'}
          </p>
        </div>

        {/* Dark mode + back to landing */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/')}
            className="btn-ghost flex-1 justify-start text-xs"
            title="Back to home"
          >
            <ArrowLeft size={14} />
            Home
          </button>
          <button
            onClick={() => setDarkMode(d => !d)}
            className="w-9 h-9 rounded-xl flex items-center justify-center
                       text-ink-secondary dark:text-white/40
                       hover:bg-surface-raised dark:hover:bg-white/5
                       transition-colors duration-200"
            title="Toggle dark mode"
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </aside>
  )
}
