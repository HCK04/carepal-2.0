import { AnimatePresence, motion } from 'framer-motion'
import { Wind, Drop, Footprints, Lightbulb, Thermometer, ArrowsClockwise } from '@phosphor-icons/react'
import { useApp } from '../../context/AppContext'

const ICONS = {
  breathe:  Wind,
  water:    Drop,
  break:    Footprints,
  lighting: Lightbulb,
  stretch:  Footprints,
  temp:     Thermometer,
}

const COLORS = {
  breathe:  '#5b8fa8',
  water:    '#4d8b6e',
  break:    '#c49a3c',
  lighting: '#c46e3c',
  stretch:  '#4d8b6e',
  temp:     '#c46e3c',
}

export default function WellnessCard() {
  const { suggestion, rotateSuggestion, setBreathingOpen } = useApp()
  const Icon  = ICONS[suggestion.category]  ?? Lightbulb
  const color = COLORS[suggestion.category] ?? '#4d8b6e'

  return (
    <div className="card p-6 flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <p className="stat-label">Wellness Tip</p>
        <button
          onClick={rotateSuggestion}
          className="w-7 h-7 rounded-xl flex items-center justify-center
                     text-ink-muted dark:text-white/30
                     hover:bg-surface-raised dark:hover:bg-white/5
                     hover:text-ink dark:hover:text-white/60
                     transition-all duration-200 active:rotate-180"
        >
          <ArrowsClockwise size={14} />
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={suggestion.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{  opacity: 0, y: -10 }}
          transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
          className="flex flex-col gap-4 flex-1"
        >
          {/* Icon + category */}
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center"
            style={{ background: color + '18' }}
          >
            <Icon size={22} style={{ color }} weight="duotone" />
          </div>

          {/* Text */}
          <p className="text-sm text-ink dark:text-white leading-relaxed flex-1">
            {suggestion.text}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Action button — shows breathing trigger if relevant */}
      {suggestion.category === 'breathe' ? (
        <button
          onClick={() => setBreathingOpen(true)}
          className="btn-primary w-full justify-center"
        >
          <Wind size={15} /> Start breathing exercise
        </button>
      ) : (
        <button
          onClick={rotateSuggestion}
          className="btn-ghost w-full justify-center border border-ink/8 dark:border-white/8 text-xs"
        >
          Next suggestion
        </button>
      )}
    </div>
  )
}
