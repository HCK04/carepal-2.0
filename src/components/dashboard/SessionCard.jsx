import { motion } from 'framer-motion'
import { Play, Stop, Coffee, Timer } from '@phosphor-icons/react'
import { useApp } from '../../context/AppContext'
import { useNavigate } from 'react-router-dom'

function fmt(sec) {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  if (h > 0) return `${h}h ${String(m).padStart(2,'0')}m`
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

export default function SessionCard() {
  const {
    sessionRunning, startSession, stopSession,
    sessionSeconds, breakCount, logBreak,
    pomodoroMode, setPomodoroMode, pomodoroPhase, pomodoroSeconds,
  } = useApp()
  const navigate = useNavigate()

  return (
    <div className="card p-6 flex flex-col gap-5 h-full">
      <div className="flex items-start justify-between">
        <div>
          <p className="stat-label mb-1">Study Session</p>
          <p className="text-xs text-ink-secondary dark:text-white/40">
            {sessionRunning ? 'Session in progress' : 'No active session'}
          </p>
        </div>
        {sessionRunning && (
          <motion.div
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
            className="w-2.5 h-2.5 rounded-full bg-sage-400 mt-1"
          />
        )}
      </div>

      {/* Timer */}
      <div className="flex flex-col items-center py-2">
        <motion.div
          key={Math.floor(sessionSeconds / 60)}
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 1 }}
          className="font-mono text-4xl font-medium tracking-tight
                     text-ink dark:text-white tabular-nums"
        >
          {fmt(sessionSeconds)}
        </motion.div>
        <p className="text-xs text-ink-muted dark:text-white/30 mt-1">
          {breakCount} break{breakCount !== 1 ? 's' : ''} taken
        </p>
      </div>

      {/* Pomodoro mode toggle */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Timer size={14} className="text-ink-muted dark:text-white/30" />
          <span className="text-xs text-ink-secondary dark:text-white/50">Pomodoro</span>
        </div>
        <button
          onClick={() => setPomodoroMode(m => !m)}
          className={`relative w-10 h-5.5 rounded-full transition-colors duration-300 ${
            pomodoroMode ? 'bg-sage-400' : 'bg-surface-raised dark:bg-dark-raised'
          }`}
          style={{ height: '22px' }}
        >
          <motion.div
            animate={{ x: pomodoroMode ? 20 : 2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-sm"
          />
        </button>
      </div>

      {/* Pomodoro phase indicator */}
      {sessionRunning && pomodoroMode && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="px-3 py-2 rounded-2xl bg-surface-raised dark:bg-dark-raised text-center"
        >
          <p className="text-xs font-medium text-ink dark:text-white capitalize mb-0.5">
            {pomodoroPhase === 'work' ? 'Focus phase' : 'Break phase'}
          </p>
          <p className="font-mono text-sm text-sage-400 tabular-nums">
            {fmt(pomodoroSeconds)} remaining
          </p>
        </motion.div>
      )}

      {/* Controls */}
      <div className="flex gap-2 mt-auto">
        {!sessionRunning ? (
          <button onClick={startSession} className="btn-primary flex-1 justify-center">
            <Play size={15} weight="fill" /> Start Session
          </button>
        ) : (
          <>
            <button
              onClick={logBreak}
              className="btn-ghost flex-1 justify-center border border-ink/8 dark:border-white/8"
            >
              <Coffee size={15} /> Break
            </button>
            <button
              onClick={stopSession}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl
                         bg-red-50 dark:bg-red-400/10 text-red-500 dark:text-red-400
                         text-sm font-medium transition-all duration-200 hover:bg-red-100
                         dark:hover:bg-red-400/15 active:scale-[0.97]"
            >
              <Stop size={14} weight="fill" /> End
            </button>
          </>
        )}
      </div>

      <button
        onClick={() => navigate('/session')}
        className="text-xs text-center text-ink-muted dark:text-white/25
                   hover:text-sage-400 transition-colors duration-200"
      >
        Open full session view
      </button>
    </div>
  )
}
