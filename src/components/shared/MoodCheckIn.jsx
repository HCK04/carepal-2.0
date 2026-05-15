import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from '@phosphor-icons/react'
import { useApp, getEmotionColor } from '../../context/AppContext'

const MOODS = [
  { key: 'calm',        label: 'Calm',        score: 2,  desc: 'Relaxed and at ease'     },
  { key: 'focused',     label: 'Focused',     score: 5,  desc: 'Present and in flow'      },
  { key: 'tired',       label: 'Tired',       score: 6,  desc: 'Low energy, need rest'    },
  { key: 'anxious',     label: 'Anxious',     score: 8,  desc: 'Worry or tension present' },
  { key: 'overwhelmed', label: 'Overwhelmed', score: 10, desc: 'Too much at once'         },
]

const MOOD_ICONS = {
  calm: '◌', focused: '◎', tired: '◗', anxious: '◈', overwhelmed: '◉',
}

export default function MoodCheckIn() {
  const { checkInOpen, setCheckInOpen, logMood, darkMode } = useApp()
  const [selected, setSelected] = useState(null)
  const [energy,   setEnergy]   = useState(3)
  const [note,     setNote]     = useState('')
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check, { passive: true })
    return () => window.removeEventListener('resize', check)
  }, [])

  const close = () => {
    setCheckInOpen(false)
    setSelected(null)
    setEnergy(3)
    setNote('')
  }

  const submit = () => {
    if (!selected) return
    logMood(selected, MOODS.find(m => m.key === selected).score)
    close()
  }

  const inner = (
    <>
      {/* Drag handle — mobile only */}
      {isMobile && (
        <div className="w-10 h-1 rounded-full bg-ink/10 dark:bg-white/10 mx-auto mb-1 flex-shrink-0" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between flex-shrink-0">
        <div>
          <p className="stat-label mb-1">Mood Check-In</p>
          <h2 className="text-xl font-semibold tracking-tight text-ink dark:text-white">
            How are you feeling?
          </h2>
        </div>
        <button
          onClick={close}
          className="w-9 h-9 rounded-xl flex items-center justify-center -mt-1
                     text-ink-muted dark:text-white/30
                     hover:bg-surface-raised dark:hover:bg-white/8
                     active:scale-90 transition-all duration-200"
        >
          <X size={16} />
        </button>
      </div>

      {/* Mood grid */}
      <div className="grid grid-cols-5 gap-2 flex-shrink-0">
        {MOODS.map(m => {
          const color     = getEmotionColor(m.key)
          const isActive  = selected === m.key
          return (
            <motion.button
              key={m.key}
              onClick={() => setSelected(m.key)}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="flex flex-col items-center gap-2 p-3 rounded-3xl border cursor-pointer"
              style={{
                borderColor: isActive ? color : darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)',
                background:  isActive ? color + '1a' : 'transparent',
              }}
            >
              <motion.span
                animate={{ scale: isActive ? 1.18 : 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                className="text-xl leading-none"
                style={{ color: isActive ? color : darkMode ? 'rgba(255,255,255,0.4)' : '#9e9d98' }}
              >
                {MOOD_ICONS[m.key]}
              </motion.span>
              <span
                className="text-[11px] font-medium leading-tight"
                style={{ color: isActive ? color : darkMode ? 'rgba(255,255,255,0.35)' : '#9e9d98' }}
              >
                {m.label}
              </span>
            </motion.button>
          )
        })}
      </div>

      {/* Selected description */}
      <AnimatePresence mode="wait">
        {selected && (
          <motion.p
            key={selected}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-ink-secondary dark:text-white/40 text-center flex-shrink-0"
          >
            {MOODS.find(m => m.key === selected)?.desc}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Energy slider */}
      <div className="flex flex-col gap-2 flex-shrink-0">
        <div className="flex justify-between items-center">
          <p className="text-xs font-medium text-ink-secondary dark:text-white/50">Energy level</p>
          <span className="font-mono text-xs text-ink-muted dark:text-white/30">{energy} / 5</span>
        </div>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map(v => (
            <motion.button
              key={v}
              onClick={() => setEnergy(v)}
              whileTap={{ scale: 0.9 }}
              className="flex-1 h-2.5 rounded-full transition-colors duration-200"
              style={{
                background: v <= energy
                  ? '#4d8b6e'
                  : darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
              }}
            />
          ))}
        </div>
        <div className="flex justify-between">
          <span className="text-[10px] text-ink-muted dark:text-white/25">Exhausted</span>
          <span className="text-[10px] text-ink-muted dark:text-white/25">Energised</span>
        </div>
      </div>

      {/* Note */}
      <div className="flex flex-col gap-1.5 flex-shrink-0">
        <label className="text-xs font-medium text-ink-secondary dark:text-white/50">
          Quick note <span className="text-ink-muted dark:text-white/25 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          maxLength={100}
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="How's it going in one sentence..."
          className="w-full px-4 py-3 rounded-2xl text-sm
                     bg-surface-raised dark:bg-dark-raised
                     text-ink dark:text-white
                     placeholder:text-ink-muted dark:placeholder:text-white/20
                     border border-ink/6 dark:border-white/6
                     outline-none focus:border-sage-400 dark:focus:border-sage-400
                     transition-colors duration-200"
        />
        <p className="text-[10px] text-ink-muted dark:text-white/25 text-right">
          {note.length}/100
        </p>
      </div>

      {/* Submit */}
      <button
        onClick={submit}
        disabled={!selected}
        className="btn-primary w-full justify-center py-3.5 flex-shrink-0
                   disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-sage-400"
      >
        Save check-in
      </button>
    </>
  )

  return (
    <AnimatePresence>
      {checkInOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={close}
            className="fixed inset-0 z-40 bg-ink/20 dark:bg-black/45 backdrop-blur-sm"
          />

          {isMobile ? (
            /* ── Mobile: bottom sheet with drag-to-dismiss ── */
            <motion.div
              drag="y"
              dragConstraints={{ top: 0 }}
              dragElastic={{ top: 0.04, bottom: 0.5 }}
              onDragEnd={(_, { offset, velocity }) => {
                if (offset.y > 90 || velocity.y > 500) close()
              }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '110%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="fixed bottom-0 left-0 right-0 z-50
                         bg-surface-card dark:bg-dark-card
                         rounded-t-[2rem] shadow-diffuse
                         px-5 pt-4 flex flex-col gap-5"
              style={{
                paddingBottom: 'calc(20px + env(safe-area-inset-bottom))',
              }}
            >
              {inner}
            </motion.div>
          ) : (
            /* ── Desktop: centered modal ── */
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1,    y: 0  }}
              exit={{   opacity: 0, scale: 0.95,  y: 12 }}
              transition={{ type: 'spring', stiffness: 340, damping: 28 }}
              className="fixed z-50 inset-0 flex items-center justify-center p-4"
              style={{ pointerEvents: 'none' }}
            >
              <div
                className="card w-full max-w-lg p-7 flex flex-col gap-6"
                style={{ pointerEvents: 'auto' }}
              >
                {inner}
              </div>
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  )
}
