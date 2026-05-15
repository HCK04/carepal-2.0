import { motion } from 'framer-motion'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from 'recharts'
// defs / linearGradient / stop are plain SVG JSX — not recharts exports
import { useApp } from '../context/AppContext'
import { Trophy, Fire, ClockCounterClockwise, ChartBar } from '@phosphor-icons/react'

const EMOTION_COLORS = {
  calm: '#5b8fa8', focused: '#4d8b6e',
  tired: '#c49a3c', anxious: '#c46e3c', overwhelmed: '#a85470',
}

function fmt(sec) {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function StatCard({ icon: Icon, label, value, sub, color, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0,  scale: 1 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.32, 0.72, 0, 1] }}
      whileHover={{ y: -3, transition: { type: 'spring', stiffness: 260, damping: 22 } }}
      className="card p-5 flex items-start gap-4 cursor-default"
    >
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1,   opacity: 1 }}
        transition={{ delay: index * 0.07 + 0.12, type: 'spring', stiffness: 320, damping: 22 }}
        className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
        style={{ background: color + '18' }}
      >
        <Icon size={20} style={{ color }} weight="duotone" />
      </motion.div>
      <div>
        <p className="stat-label mb-1">{label}</p>
        <p className="text-xl font-semibold tracking-tight text-ink dark:text-white">{value}</p>
        {sub && <p className="text-xs text-ink-muted dark:text-white/30 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  )
}

function AreaTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  const color = EMOTION_COLORS[d.mood] ?? '#4d8b6e'
  return (
    <div className="bg-surface-card dark:bg-dark-card shadow-card rounded-2xl px-3 py-2.5 text-xs">
      <p className="font-medium text-ink dark:text-white mb-0.5">{label}</p>
      <p className="font-mono" style={{ color }}>
        Score {d.score} · <span className="capitalize">{d.mood}</span>
      </p>
      <p className="text-ink-muted dark:text-white/30 mt-0.5">{d.sessions} session{d.sessions !== 1 ? 's' : ''}</p>
    </div>
  )
}

function BarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-card dark:bg-dark-card shadow-card rounded-2xl px-3 py-2.5 text-xs">
      <p className="font-medium text-ink dark:text-white mb-0.5">{label}</p>
      <p className="font-mono text-sage-400">{fmt(payload[0].value)}</p>
    </div>
  )
}

export default function History() {
  const { moodHistory, sessionHistory, streak } = useApp()

  const avgScore   = (moodHistory.reduce((a, b) => a + b.score, 0) / moodHistory.length).toFixed(1)
  const totalTime  = sessionHistory.reduce((a, s) => a + s.duration, 0)
  const avgSession = Math.round(totalTime / sessionHistory.length / 60)
  const bestDay    = [...moodHistory].sort((a, b) => a.score - b.score)[0]

  const weekEnd   = new Date(Date.now() - 1 * 86400000)
  const weekStart = new Date(Date.now() - 7 * 86400000)
  const fmtDay    = (d) => d.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })
  const weekLabel = `${fmtDay(weekStart)} – ${fmtDay(weekEnd)}`

  const weekSessions  = sessionHistory.filter(s => s.timestamp >= weekStart.getTime())
  const weekHours     = (weekSessions.reduce((a, s) => a + s.duration, 0) / 3600).toFixed(1)
  const weekBreaks    = weekSessions.reduce((a, s) => a + s.breaks, 0)
  const weekExpBreaks = weekSessions.reduce((a, s) => a + Math.floor(s.duration / 2700), 0)
  const breakPct      = weekExpBreaks > 0 ? Math.round((weekBreaks / weekExpBreaks) * 100) : 0
  const weekScores    = weekSessions.map(s => s.avgScore)
  const weekWellness  = weekScores.length
    ? (10 - weekScores.reduce((a, b) => a + b, 0) / weekScores.length).toFixed(1)
    : avgScore

  const moodDist = ['calm','focused','tired','anxious','overwhelmed'].map(m => ({
    mood:  m,
    count: moodHistory.filter(h => h.mood === m).length,
  })).filter(d => d.count > 0)

  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06 } },
  }
  const item = {
    hidden: { opacity: 0, y: 16 },
    show:   { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.32, 0.72, 0, 1] } },
  }

  return (
    <div className="p-4 md:p-7 max-w-[1100px] mx-auto">
      <motion.div variants={stagger} initial="hidden" animate="show" className="flex flex-col gap-6">

        {/* Header */}
        <motion.div variants={item}>
          <p className="stat-label mb-1">Wellness History</p>
          <h1 className="text-2xl font-semibold tracking-tight text-ink dark:text-white">
            Your trends &amp; insights
          </h1>
        </motion.div>

        {/* Stats row */}
        <motion.div variants={item}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <StatCard index={0} icon={ChartBar} label="Avg Score"   value={avgScore + ' / 10'}    sub="Last 14 days"        color="#4d8b6e" />
          <StatCard index={1} icon={Fire}     label="Streak"      value={streak + ' days'}      sub="Consecutive wellness" color="#c46e3c" />
          <StatCard index={2} icon={ClockCounterClockwise} label="Avg Session" value={avgSession + ' min'} sub="Per study session" color="#5b8fa8" />
          <StatCard index={3} icon={Trophy}   label="Best Day"    value={bestDay.date}          sub={'Score ' + bestDay.score} color="#c49a3c" />
        </motion.div>

        {/* 14-day mood chart */}
        <motion.div variants={item} className="card p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <p className="stat-label mb-1">Stress Score Trend</p>
              <p className="text-xs text-ink-secondary dark:text-white/40">14-day overview</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {Object.entries(EMOTION_COLORS).map(([m, c]) => (
                <div key={m} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: c }} />
                  <span className="text-[10px] text-ink-muted dark:text-white/30 capitalize">{m}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={moodHistory} margin={{ top: 6, right: 4, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#4d8b6e" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#4d8b6e" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9e9d98', fontFamily: 'Outfit' }}
                       axisLine={false} tickLine={false} dy={6} />
                <YAxis domain={[0, 10]} ticks={[0, 5, 10]}
                       tick={{ fontSize: 10, fill: '#9e9d98', fontFamily: 'Outfit' }}
                       axisLine={false} tickLine={false} />
                <Tooltip content={<AreaTooltip />}
                         cursor={{ stroke: '#4d8b6e', strokeWidth: 1, strokeDasharray: '4 4' }} />
                <Area type="monotone" dataKey="score"
                      stroke="#4d8b6e" strokeWidth={2}
                      fill="url(#histGrad)"
                      dot={(p) => {
                        const c = EMOTION_COLORS[p.payload.mood] ?? '#4d8b6e'
                        return <circle key={p.key} cx={p.cx} cy={p.cy} r={3.5}
                                       fill={c} stroke="white" strokeWidth={1.5} />
                      }}
                      activeDot={{ r: 5, fill: '#4d8b6e', stroke: 'white', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Bottom row: mood distribution + session log */}
        <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-5 gap-5">

          {/* Mood distribution bar chart */}
          <div className="card p-6 md:col-span-2 flex flex-col gap-4">
            <p className="stat-label">Mood Distribution</p>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moodDist} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}
                          barSize={28}>
                  <XAxis dataKey="mood"
                         tick={{ fontSize: 10, fill: '#9e9d98', fontFamily: 'Outfit' }}
                         axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#9e9d98', fontFamily: 'Outfit' }}
                         axisLine={false} tickLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const d = payload[0].payload
                      return (
                        <div className="bg-surface-card dark:bg-dark-card shadow-card rounded-2xl px-3 py-2 text-xs">
                          <p className="capitalize font-medium text-ink dark:text-white">{d.mood}</p>
                          <p className="text-ink-muted dark:text-white/30">{d.count} day{d.count !== 1 ? 's' : ''}</p>
                        </div>
                      )
                    }}
                    cursor={{ fill: 'rgba(128,128,128,0.06)' }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {moodDist.map(d => (
                      <Cell key={d.mood} fill={EMOTION_COLORS[d.mood] ?? '#4d8b6e'} opacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Session history list */}
          <div className="card p-6 md:col-span-3 flex flex-col gap-3">
            <p className="stat-label">Recent Sessions</p>
            <div className="flex flex-col divide-y divide-ink/5 dark:divide-white/5">
              {sessionHistory.slice(0, 6).map((s, i) => {
                const color = EMOTION_COLORS[s.mood] ?? '#4d8b6e'
                return (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ background: color }}
                      />
                      <div>
                        <p className="text-sm font-medium text-ink dark:text-white">{s.date}</p>
                        <p className="text-xs text-ink-muted dark:text-white/30">
                          {s.breaks} break{s.breaks !== 1 ? 's' : ''} · avg score {s.avgScore}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm text-ink dark:text-white">{fmt(s.duration)}</p>
                      <p className="text-[10px] capitalize mt-0.5" style={{ color }}>
                        {s.mood}
                      </p>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </motion.div>

        {/* Weekly report card */}
        <motion.div variants={item}
          className="card p-6 bg-gradient-to-br from-sage-50 to-white
                     dark:from-sage-400/8 dark:to-dark-card"
        >
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <p className="stat-label mb-1">Weekly Wellness Report</p>
              <h3 className="text-lg font-semibold tracking-tight text-ink dark:text-white mb-2">
                Week of {weekLabel}
              </h3>
              <p className="text-sm text-ink-secondary dark:text-white/50 max-w-[52ch] leading-relaxed">
                You had a productive week with good emotional balance. Your stress peaked on{' '}
                {bestDay.date} — consider fewer back-to-back sessions without breaks. Your best
                days were when the room temperature was below 25°C.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Wellness score',   value: `${weekWellness} / 10` },
                { label: 'Break compliance', value: `${breakPct}%` },
                { label: 'Study hours',      value: `${weekHours} h` },
              ].map(s => (
                <div key={s.label} className="text-right">
                  <p className="text-xl font-semibold tracking-tight text-ink dark:text-white">
                    {s.value}
                  </p>
                  <p className="text-[11px] text-ink-muted dark:text-white/30">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

      </motion.div>
    </div>
  )
}
