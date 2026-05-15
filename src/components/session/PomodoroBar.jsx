import { motion } from 'framer-motion'
import { useApp } from '../../context/AppContext'

export default function PomodoroBar() {
  const { pomodoroMode, pomodoroPhase, pomodoroSeconds, sessionRunning } = useApp()

  if (!pomodoroMode || !sessionRunning) return null

  const total    = pomodoroPhase === 'work' ? 25 * 60 : 5 * 60
  const progress = 1 - pomodoroSeconds / total
  const color    = pomodoroPhase === 'work' ? '#4d8b6e' : '#5b8fa8'

  return (
    <div className="fixed top-0 left-[220px] right-0 z-30 h-[3px] bg-surface-raised dark:bg-dark-raised">
      <motion.div
        className="h-full rounded-r-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${progress * 100}%` }}
        transition={{ duration: 0.8, ease: 'linear' }}
      />
    </div>
  )
}
