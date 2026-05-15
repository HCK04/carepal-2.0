import { useEffect, useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from '@phosphor-icons/react'
import { useApp } from '../../context/AppContext'

const PHASES = [
  { label: 'Breathe in',  duration: 4000, scale: 1   },
  { label: 'Hold',         duration: 4000, scale: 1   },
  { label: 'Breathe out', duration: 4000, scale: 0.45 },
]
const TOTAL_CYCLES = 4

export default function BreathingExercise() {
  const { breathingOpen, setBreathingOpen } = useApp()
  const [phase,    setPhase]    = useState(0)
  const [cycle,    setCycle]    = useState(0)
  const [progress, setProgress] = useState(0)

  const close = useCallback(() => {
    setBreathingOpen(false)
    setPhase(0)
    setCycle(0)
    setProgress(0)
  }, [setBreathingOpen])

  useEffect(() => {
    if (!breathingOpen) return

    setPhase(0)
    setCycle(0)
    setProgress(0)

    let p = 0, c = 0
    let start = Date.now()
    let raf

    function tick() {
      const elapsed = Date.now() - start
      const phaseDur = PHASES[p].duration
      const prog = Math.min(elapsed / phaseDur, 1)
      setProgress(prog)

      if (elapsed >= phaseDur) {
        start = Date.now()
        p = (p + 1) % PHASES.length
        setPhase(p)
        if (p === 0) {
          c += 1
          setCycle(c)
          if (c >= TOTAL_CYCLES) { close(); return }
        }
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [breathingOpen, close])

  const currentPhase  = PHASES[phase]
  const isInhale      = phase === 0
  const ringScale     = isInhale
    ? 0.45 + progress * 0.55
    : phase === 1
      ? 1
      : 1 - progress * 0.55

  return (
    <AnimatePresence>
      {breathingOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{  opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-50 flex items-center justify-center
                     bg-surface-base/80 dark:bg-dark-base/80 backdrop-blur-md"
        >
          {/* Close */}
          <button
            onClick={close}
            className="absolute right-6 w-9 h-9 rounded-xl flex items-center justify-center
                       text-ink-secondary dark:text-white/50
                       hover:bg-surface-raised dark:hover:bg-white/8
                       active:scale-90 transition-all duration-200"
            style={{ top: 'calc(1.5rem + env(safe-area-inset-top))' }}
          >
            <X size={18} />
          </button>

          <div className="flex flex-col items-center gap-10 px-6">

            {/* Header */}
            <div className="text-center">
              <p className="stat-label mb-2">Breathing Exercise</p>
              <p className="text-xs text-ink-secondary dark:text-white/40">
                Cycle {cycle + 1} of {TOTAL_CYCLES}
              </p>
            </div>

            {/* Animated rings */}
            <div className="relative flex items-center justify-center" style={{ width: 240, height: 240 }}>
              {/* Outer ambient pulse */}
              <motion.div
                className="absolute rounded-full"
                style={{ width: 240, height: 240, background: 'rgba(91,143,168,0.06)' }}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              />
              {/* Breathing ring */}
              <motion.div
                className="absolute rounded-full"
                style={{ width: 200, height: 200 }}
                animate={{ scale: ringScale }}
                transition={{ duration: currentPhase.duration / 1000, ease: 'easeInOut' }}
              >
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background: 'radial-gradient(circle at 40% 35%, rgba(91,143,168,0.35), rgba(77,139,110,0.25))',
                    border: '1.5px solid rgba(91,143,168,0.3)',
                    boxShadow: '0 0 40px rgba(91,143,168,0.15), inset 0 1px 0 rgba(255,255,255,0.15)',
                  }}
                />
              </motion.div>
              {/* Center text */}
              <div className="relative z-10 text-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={phase}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{  opacity: 0, y: -6 }}
                    transition={{ duration: 0.3 }}
                    className="text-base font-medium text-ink dark:text-white tracking-tight"
                  >
                    {currentPhase.label}
                  </motion.p>
                </AnimatePresence>
                <p className="font-mono text-2xl font-medium text-ink dark:text-white mt-1 tabular-nums">
                  {Math.ceil((1 - progress) * currentPhase.duration / 1000)}s
                </p>
              </div>
            </div>

            {/* Phase progress dots */}
            <div className="flex items-center gap-2">
              {PHASES.map((ph, i) => (
                <div
                  key={ph.label}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    i === phase
                      ? 'w-8 bg-sage-400'
                      : i < phase
                        ? 'w-3 bg-sage-300'
                        : 'w-3 bg-surface-raised dark:bg-dark-raised'
                  }`}
                />
              ))}
            </div>

            <p className="text-xs text-ink-muted dark:text-white/30 text-center max-w-[28ch]">
              Breathe at your own pace. This pattern helps calm your nervous system.
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
