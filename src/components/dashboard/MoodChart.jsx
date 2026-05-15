import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useApp } from '../../context/AppContext'

const EMOTION_COLORS = {
  calm: '#5b8fa8', focused: '#4d8b6e',
  tired: '#c49a3c', anxious: '#c46e3c', overwhelmed: '#a85470',
}

function CustomDot({ cx, cy, payload }) {
  const color = EMOTION_COLORS[payload.mood] ?? '#4d8b6e'
  return (
    <circle cx={cx} cy={cy} r={3.5} fill={color} stroke="white" strokeWidth={1.5} />
  )
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  const color = EMOTION_COLORS[d.mood] ?? '#4d8b6e'
  return (
    <div className="bg-surface-card dark:bg-dark-card shadow-card rounded-2xl px-3 py-2.5 text-xs">
      <p className="font-medium text-ink dark:text-white mb-0.5">{label}</p>
      <p className="font-mono" style={{ color }}>
        Score {d.score} · <span className="capitalize">{d.mood}</span>
      </p>
    </div>
  )
}

export default function MoodChart() {
  const { moodHistory } = useApp()
  const last7 = moodHistory.slice(-7)

  return (
    <div className="card p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="stat-label mb-1">Mood History</p>
          <p className="text-xs text-ink-secondary dark:text-white/40">Last 7 days</p>
        </div>
        <div className="flex items-center gap-3">
          {['calm','focused','tired','anxious'].map(m => (
            <div key={m} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: EMOTION_COLORS[m] }} />
              <span className="text-[10px] text-ink-muted dark:text-white/30 capitalize">{m}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="h-36">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={last7} margin={{ top: 6, right: 4, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#4d8b6e" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#4d8b6e" stopOpacity={0}    />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: '#9e9d98', fontFamily: 'Outfit' }}
              axisLine={false}
              tickLine={false}
              dy={6}
            />
            <YAxis
              domain={[0, 10]}
              ticks={[0, 5, 10]}
              tick={{ fontSize: 10, fill: '#9e9d98', fontFamily: 'Outfit' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#4d8b6e', strokeWidth: 1, strokeDasharray: '4 4' }} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#4d8b6e"
              strokeWidth={2}
              fill="url(#chartGrad)"
              dot={<CustomDot />}
              activeDot={{ r: 5, fill: '#4d8b6e', stroke: 'white', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
