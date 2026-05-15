import { motion } from 'framer-motion'
import { useApp, getEmotionLabel, getEmotionColor } from '../../context/AppContext'

const GREETINGS = ['Good morning', 'Good afternoon', 'Good evening']
const ENCOURAGEMENTS = [
  "Take it one page at a time.",
  "Progress over perfection.",
  "Your effort today shapes tomorrow.",
  "Small steps still move you forward.",
  "You're doing better than you think.",
]

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return GREETINGS[0]
  if (h < 18) return GREETINGS[1]
  return GREETINGS[2]
}

const heroStagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}
const heroLine = {
  hidden: { opacity: 0, y: 14 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.32, 0.72, 0, 1] } },
}

export default function WelcomeHero({ onCheckIn }) {
  const { currentMood, stressScore, streak } = useApp()
  const color  = getEmotionColor(currentMood)
  const label  = getEmotionLabel(currentMood)
  const quote  = ENCOURAGEMENTS[new Date().getDay() % ENCOURAGEMENTS.length]

  return (
    <div className="flex items-start justify-between gap-6 flex-wrap">
      {/* Left — greeting */}
      <motion.div variants={heroStagger} initial="hidden" animate="show">
        <motion.p variants={heroLine} className="stat-label mb-2">
          {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        </motion.p>
        <motion.h1 variants={heroLine}
          className="text-3xl md:text-4xl font-semibold tracking-tight text-ink dark:text-white leading-tight mb-2">
          {getGreeting()}.
        </motion.h1>
        <motion.p variants={heroLine}
          className="text-sm text-ink-secondary dark:text-white/40 max-w-[42ch] leading-relaxed">
          {quote}
        </motion.p>

        {/* Streak */}
        <motion.div variants={heroLine}
          className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full
                     bg-surface-raised dark:bg-dark-raised">
          <motion.span
            animate={{ rotate: [0, -8, 8, -4, 0] }}
            transition={{ delay: 0.8, duration: 0.6, ease: 'easeInOut' }}
            className="text-sm leading-none"
          >
            🌱
          </motion.span>
          <span className="text-xs font-medium text-ink-secondary dark:text-white/50">
            {streak}-day wellness streak
          </span>
        </motion.div>
      </motion.div>

      {/* Right — mood state + check-in button */}
      <motion.div
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2, duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
        className="flex flex-col items-end gap-3"
      >
        <motion.div
          key={currentMood}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="px-4 py-2 rounded-2xl border text-sm font-medium tracking-tight"
          style={{ color, background: color + '18', borderColor: color + '30' }}
        >
          Feeling {label}
        </motion.div>
        <motion.button
          onClick={onCheckIn}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="btn-ghost border border-ink/8 dark:border-white/8 text-xs"
        >
          Check in now
        </motion.button>
      </motion.div>
    </div>
  )
}
