import { motion } from 'framer-motion'
import {
  Play, Stop, Coffee, Wind, Timer,
} from '@phosphor-icons/react'
import { useApp, getEmotionColor, getEmotionLabel } from '../context/AppContext'
import PomodoroBar from '../components/session/PomodoroBar'
import EnvironmentCard from '../components/dashboard/EnvironmentCard'
import WellnessCard    from '../components/dashboard/WellnessCard'

function fmt(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, '0')
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0')
  const s = String(sec % 60).padStart(2, '0')
  return `${h}:${m}:${s}`
}

export default function Session() {
  const {
    sessionRunning, startSession, stopSession,
    sessionSeconds, breakCount, logBreak,
    pomodoroMode, setPomodoroMode,
    pomodoroPhase, pomodoroSeconds,
    stressScore, currentMood,
    setBreathingOpen, setCheckInOpen,
  } = useApp()

  const color = getEmotionColor(currentMood)
  const label = getEmotionLabel(currentMood)

  return (
    <>
      <PomodoroBar />

      <div className="p-4 md:p-7 max-w-[1100px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
        >
          {/* Page header */}
          <div className="mb-5 md:mb-8">
            <p className="stat-label mb-1">Study Session</p>
            <h1 className="text-2xl font-semibold tracking-tight text-ink dark:text-white">
              {sessionRunning ? 'Session in progress' : 'Ready when you are'}
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">

            {/* ── Main timer column ── */}
            <div className="lg:col-span-2 flex flex-col gap-4 md:gap-5">

              {/* Timer card */}
              <div className="card p-6 md:p-8 flex flex-col items-center gap-5 md:gap-6">

                {/* State pill */}
                <div
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ color, background: color + '18' }}
                >
                  {label}
                </div>

                {/* Main timer */}
                <motion.div
                  key={Math.floor(sessionSeconds / 60)}
                  initial={{ opacity: 0.5, scale: 0.97 }}
                  animate={{ opacity: 1,   scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className="font-mono text-[56px] md:text-7xl font-medium tracking-tight
                             text-ink dark:text-white tabular-nums leading-none"
                >
                  {fmt(sessionSeconds)}
                </motion.div>

                {/* Stats row */}
                <div className="flex items-center gap-6 md:gap-8 text-center">
                  <div>
                    <p className="font-mono text-lg md:text-xl font-medium text-ink dark:text-white">
                      {breakCount}
                    </p>
                    <p className="text-xs text-ink-muted dark:text-white/30 mt-0.5">Breaks</p>
                  </div>
                  <div className="w-px h-8 bg-ink/8 dark:bg-dark-raised" />
                  <div>
                    <p className="font-mono text-lg md:text-xl font-medium text-ink dark:text-white">
                      {stressScore}
                      <span className="text-sm text-ink-muted dark:text-white/30">/10</span>
                    </p>
                    <p className="text-xs text-ink-muted dark:text-white/30 mt-0.5">Stress</p>
                  </div>
                  <div className="w-px h-8 bg-ink/8 dark:bg-dark-raised" />
                  <div>
                    <p className="font-mono text-lg md:text-xl font-medium text-ink dark:text-white">
                      {Math.floor(sessionSeconds / 60)}
                    </p>
                    <p className="text-xs text-ink-muted dark:text-white/30 mt-0.5">Minutes</p>
                  </div>
                </div>

                {/* Controls — mobile: full-width grid; desktop: row */}
                {!sessionRunning ? (
                  <motion.button
                    onClick={startSession}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                    className="btn-primary w-full md:w-auto px-8 py-3.5 md:py-3 text-base justify-center"
                  >
                    <Play size={18} weight="fill" /> Start Session
                  </motion.button>
                ) : (
                  <>
                    {/* Mobile controls grid */}
                    <div className="w-full grid grid-cols-3 gap-2.5 md:hidden">
                      {[
                        { icon: Coffee, label: 'Break',   onClick: logBreak,                    red: false },
                        { icon: Wind,   label: 'Breathe', onClick: () => setBreathingOpen(true), red: false },
                        { icon: Stop,   label: 'End',     onClick: stopSession,                  red: true  },
                      ].map(({ icon: Icon, label: lbl, onClick, red }) => (
                        <motion.button
                          key={lbl}
                          onClick={onClick}
                          whileTap={{ scale: 0.88 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                          className={[
                            'flex flex-col items-center gap-1.5 py-3.5 rounded-2xl text-xs font-medium',
                            red
                              ? 'bg-red-50 dark:bg-red-400/10 text-red-500 dark:text-red-400'
                              : 'bg-surface-raised dark:bg-dark-raised text-ink-secondary dark:text-white/50',
                          ].join(' ')}
                        >
                          <Icon size={19} weight={red ? 'fill' : 'regular'} />
                          {lbl}
                        </motion.button>
                      ))}
                    </div>

                    {/* Desktop controls row */}
                    <div className="hidden md:flex items-center gap-3 flex-wrap justify-center">
                      <button
                        onClick={logBreak}
                        className="btn-ghost px-5 py-2.5 border border-ink/8 dark:border-white/8"
                      >
                        <Coffee size={16} /> Log a break
                      </button>
                      <button
                        onClick={() => setBreathingOpen(true)}
                        className="btn-ghost px-5 py-2.5 border border-ink/8 dark:border-white/8"
                      >
                        <Wind size={16} /> Breathe
                      </button>
                      <button
                        onClick={stopSession}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-2xl
                                   bg-red-50 dark:bg-red-400/10 text-red-500 dark:text-red-400
                                   text-sm font-medium transition-all duration-200
                                   hover:bg-red-100 dark:hover:bg-red-400/15 active:scale-[0.97]"
                      >
                        <Stop size={15} weight="fill" /> End Session
                      </button>
                    </div>
                  </>
                )}

                <button
                  onClick={() => setCheckInOpen(true)}
                  className="text-xs text-ink-muted dark:text-white/25
                             hover:text-sage-400 transition-colors duration-200 active:scale-95"
                >
                  Update my mood
                </button>
              </div>

              {/* Pomodoro settings card */}
              <div className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <Timer size={16} className="text-ink-secondary dark:text-white/50" weight="duotone" />
                    <div>
                      <p className="text-sm font-medium text-ink dark:text-white tracking-tight">
                        Pomodoro Mode
                      </p>
                      <p className="text-xs text-ink-muted dark:text-white/30">25 min focus / 5 min break</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPomodoroMode(m => !m)}
                    className={`relative flex-shrink-0 rounded-full transition-colors duration-300 ${
                      pomodoroMode ? 'bg-sage-400' : 'bg-surface-raised dark:bg-dark-raised'
                    }`}
                    style={{ width: 44, height: 24 }}
                  >
                    <motion.div
                      animate={{ x: pomodoroMode ? 22 : 2 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute top-[4px] w-4 h-4 rounded-full bg-white shadow-sm"
                    />
                  </button>
                </div>

                {sessionRunning && pomodoroMode && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="pt-3 border-t border-ink/5 dark:border-white/5"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-ink dark:text-white capitalize">
                        {pomodoroPhase === 'work' ? 'Focus phase' : 'Break phase'}
                      </span>
                      <span className="font-mono text-xs text-sage-400 tabular-nums">
                        {String(Math.floor(pomodoroSeconds / 60)).padStart(2,'0')}:
                        {String(pomodoroSeconds % 60).padStart(2,'0')} left
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-surface-raised dark:bg-dark-raised overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          background: pomodoroPhase === 'work' ? '#4d8b6e' : '#5b8fa8',
                          width: `${(1 - pomodoroSeconds / (pomodoroPhase === 'work' ? 1500 : 300)) * 100}%`,
                        }}
                        transition={{ duration: 0.8, ease: 'linear' }}
                      />
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* ── Side column ── */}
            <div className="flex flex-col gap-4 md:gap-5">
              <WellnessCard />
              <EnvironmentCard />
            </div>
          </div>
        </motion.div>
      </div>
    </>
  )
}
