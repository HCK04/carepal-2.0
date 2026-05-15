import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Leaf, Brain, Lightning, Moon, Sun } from '@phosphor-icons/react'
import { useApp } from '../context/AppContext'

const features = [
  {
    icon: Brain,
    title: 'Emotional Awareness',
    desc: 'Tracks mood, stress, and energy in real time — adapting to how you actually feel.',
  },
  {
    icon: Lightning,
    title: 'Smart Sessions',
    desc: 'Pomodoro-style study cycles with automatic break reminders and presence detection.',
  },
  {
    icon: Leaf,
    title: 'Environment Sensing',
    desc: 'Reads your desk environment — temperature, light, noise — and adjusts suggestions accordingly.',
  },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const { darkMode, setDarkMode } = useApp()
  const bg = darkMode ? '#18171a' : '#f7f6f3'

  return (
    <div className="min-h-[100dvh] bg-surface-base dark:bg-dark-base flex flex-col overflow-x-hidden">

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative flex items-center justify-center min-h-[100dvh] overflow-hidden">

        {/* Video background — hero_video.mp4 must be inside /public folder */}
        <video
          className="absolute inset-0 w-full h-full object-cover"
          src="./hero_video.mp4"
          autoPlay
          muted
          loop
          playsInline
        />

        {/* Four soft directional fades — color adapts to current theme */}
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: `linear-gradient(to bottom, ${bg} 0%, transparent 22%)` }} />
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: `linear-gradient(to top,    ${bg} 0%, transparent 22%)` }} />
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: `linear-gradient(to right,  ${bg} 0%, transparent 18%)` }} />
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: `linear-gradient(to left,   ${bg} 0%, transparent 18%)` }} />

        {/* Dark mode toggle — top right */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={() => setDarkMode(d => !d)}
          className="absolute right-5 z-20 w-9 h-9 rounded-xl flex items-center justify-center
                     bg-surface-card/60 dark:bg-dark-card/60 backdrop-blur-sm
                     border border-ink/6 dark:border-white/8
                     text-ink-secondary dark:text-white/50
                     hover:text-ink dark:hover:text-white/80
                     active:scale-90 transition-all duration-200"
          style={{ top: 'calc(1.25rem + env(safe-area-inset-top))' }}
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </motion.button>

        {/* Centered hero content */}
        <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-3xl mx-auto">

          {/* Pill badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                             bg-sage-400/10 border border-sage-400/20
                             text-sage-500 text-xs font-medium tracking-wide uppercase">
              <Leaf size={12} weight="fill" />
              AI Wellness Companion
            </span>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.32, 0.72, 0, 1] }}
            className="text-5xl md:text-7xl font-semibold tracking-tight leading-[1.05]
                       text-ink dark:text-white text-balance mb-5"
          >
            Study better.<br />
            <span className="text-sage-400">Feel better.</span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease: [0.32, 0.72, 0, 1] }}
            className="text-base md:text-lg text-ink dark:text-white/80
                       leading-relaxed max-w-[52ch] mb-10"
            style={{ textShadow: '0 1px 12px rgba(0,0,0,0.45)' }}
          >
            CarePal monitors your emotional well-being while you study —
            sensing your environment, tracking your mood, and guiding you
            toward healthier learning habits.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease: [0.32, 0.72, 0, 1] }}
            className="flex flex-col sm:flex-row items-center gap-3"
          >
            <button
              onClick={() => navigate('/dashboard')}
              className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl
                         bg-sage-400 text-white font-medium text-sm tracking-tight
                         shadow-[0_4px_20px_-4px_rgba(77,139,110,0.45)]
                         transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]
                         hover:bg-sage-500 hover:shadow-[0_8px_28px_-4px_rgba(77,139,110,0.55)]
                         active:scale-[0.97] active:-translate-y-[1px]"
            >
              Open Dashboard
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </button>
            <button
              onClick={() => navigate('/session')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl
                         text-ink-secondary dark:text-white/50 text-sm font-medium
                         border border-ink/8 dark:border-white/8
                         transition-all duration-200 ease-smooth
                         hover:border-ink/16 hover:text-ink dark:hover:text-white/80
                         active:scale-[0.97]"
            >
              Start a session
            </button>
          </motion.div>

          {/* Scroll hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5"
          >
            <span className="text-[11px] tracking-widest uppercase text-ink-muted dark:text-white/25 font-medium">
              Scroll
            </span>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
              className="w-[1px] h-6 bg-gradient-to-b from-ink-muted/60 to-transparent dark:from-white/20"
            />
          </motion.div>
        </div>
      </section>

      {/* ── Feature strip ────────────────────────────────────────── */}
      <section className="relative z-10 bg-surface-base dark:bg-dark-base px-6 pb-24 pt-4">
        <div className="max-w-5xl mx-auto">

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center stat-label mb-12"
          >
            What CarePal does
          </motion.p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: [0.32, 0.72, 0, 1] }}
                whileHover={{ y: -6, scale: 1.02,
                              transition: { type: 'spring', stiffness: 280, damping: 22 } }}
                className="card p-7 flex flex-col gap-4 cursor-default"
              >
                <div className="w-10 h-10 rounded-2xl bg-sage-50 dark:bg-sage-400/10
                                flex items-center justify-center">
                  <f.icon size={20} className="text-sage-400" weight="duotone" />
                </div>
                <div>
                  <h3 className="font-semibold text-ink dark:text-white text-[15px] mb-1.5 tracking-tight">
                    {f.title}
                  </h3>
                  <p className="text-sm text-ink-secondary dark:text-white/40 leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-14 text-center"
          >
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-primary mx-auto"
            >
              Get started <ArrowRight size={15} />
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
