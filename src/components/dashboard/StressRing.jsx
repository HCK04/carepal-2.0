import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { useApp, getEmotionColor, getEmotionLabel } from '../../context/AppContext'

const SIZE   = 140
const STROKE = 9
const R      = (SIZE - STROKE) / 2
const CIRC   = 2 * Math.PI * R

const STATE_DESCRIPTIONS = {
  calm:        'You are relaxed. Good conditions for deep focus.',
  focused:     'Good balance of energy and calm. Keep it up.',
  tired:       'Fatigue building. Consider a short break soon.',
  anxious:     'Stress is elevated. A breathing exercise may help.',
  overwhelmed: 'High stress detected. Please take a break now.',
}

export default function StressRing() {
  const { stressScore, currentMood } = useApp()
  const color       = getEmotionColor(currentMood)
  const label       = getEmotionLabel(currentMood)
  const description = STATE_DESCRIPTIONS[currentMood] ?? ''

  const progress = useMotionValue(0)
  const dashOffset = useTransform(progress, v => CIRC * (1 - v / 10))

  useEffect(() => {
    const ctrl = animate(progress, stressScore, {
      duration: 1.2,
      ease: [0.32, 0.72, 0, 1],
    })
    return () => ctrl.stop()
  }, [stressScore])

  const isStressed = stressScore >= 8

  return (
    <div className="card p-6 flex flex-col gap-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="stat-label mb-1">Stress Score</p>
          <motion.p
            key={description}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-xs text-ink-secondary dark:text-white/40 max-w-[22ch] leading-snug"
          >
            {description}
          </motion.p>
        </div>
        <motion.div
          key={currentMood}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="px-2.5 py-1 rounded-xl text-xs font-medium"
          style={{ color, background: color + '18' }}
        >
          {label}
        </motion.div>
      </div>

      <div className="flex items-center gap-6">
        {/* SVG ring */}
        <div className="relative flex-shrink-0" style={{ width: SIZE, height: SIZE }}>
          {/* Pulse ring when stressed */}
          {isStressed && (
            <div
              className="absolute inset-0 rounded-full animate-pulse-ring"
              style={{ background: color + '20' }}
            />
          )}

          <svg width={SIZE} height={SIZE} className="-rotate-90">
            {/* Track */}
            <circle
              cx={SIZE / 2} cy={SIZE / 2} r={R}
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE}
              className="text-surface-raised dark:text-white/6"
            />
            {/* Progress arc */}
            <motion.circle
              cx={SIZE / 2} cy={SIZE / 2} r={R}
              fill="none"
              stroke={color}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={CIRC}
              style={{ strokeDashoffset: dashOffset }}
            />
          </svg>

          {/* Center score */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              key={stressScore}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1,   opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="font-mono text-2xl font-medium tracking-tight text-ink dark:text-white"
            >
              {stressScore}
            </motion.span>
            <span className="text-[10px] text-ink-muted dark:text-white/30 tracking-wide">
              / 10
            </span>
          </div>
        </div>

        {/* Scale legend */}
        <div className="flex flex-col gap-2 flex-1">
          {[
            { range: '0–3',  label: 'Calm',       color: '#5b8fa8' },
            { range: '4–5',  label: 'Focused',    color: '#4d8b6e' },
            { range: '6–7',  label: 'Tired',      color: '#c49a3c' },
            { range: '8–9',  label: 'Anxious',    color: '#c46e3c' },
            { range: '10+',  label: 'Overwhelmed',color: '#a85470' },
          ].map(row => (
            <div key={row.label} className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: row.color }}
              />
              <span className="text-[11px] text-ink-secondary dark:text-white/40 flex-1">
                {row.label}
              </span>
              <span className="font-mono text-[10px] text-ink-muted dark:text-white/25">
                {row.range}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
