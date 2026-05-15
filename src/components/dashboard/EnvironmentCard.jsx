import { motion } from 'framer-motion'
import { Thermometer, Drop, Sun, SpeakerNone } from '@phosphor-icons/react'
import { useApp } from '../../context/AppContext'
import { DEMO_MODE } from '../../services/espApi'

function Metric({ icon: Icon, label, value, unit, status, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 p-3 rounded-2xl bg-surface-raised dark:bg-dark-raised"
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: color + '18' }}
      >
        <Icon size={16} style={{ color }} weight="duotone" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-medium text-ink-muted dark:text-white/50 uppercase tracking-wider mb-0.5">
          {label}
        </p>
        <p className="text-sm font-medium text-ink dark:text-white tracking-tight">
          <span className="font-mono">{value}</span>
          <span className="text-ink-muted dark:text-white/40 text-xs ml-0.5">{unit}</span>
        </p>
      </div>
      <span
        className="text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0"
        style={{ color, background: color + '18' }}
      >
        {status}
      </span>
    </motion.div>
  )
}

const WAITING = { status: 'Waiting', color: '#9e9d98' }

function classify(env) {
  const temp  = env.temp == null  ? WAITING
              : env.temp  > 27    ? { status: 'Warm',    color: '#c46e3c' }
              : env.temp  > 24    ? { status: 'Normal',  color: '#4d8b6e' }
              :                     { status: 'Cool',    color: '#5b8fa8' }

  const hum   = env.humidity == null ? WAITING
              : env.humidity > 65    ? { status: 'Stuffy',   color: '#c46e3c' }
              : env.humidity > 30    ? { status: 'Good',     color: '#4d8b6e' }
              :                        { status: 'Dry',      color: '#c49a3c' }

  const light = env.light == null ? WAITING
              : env.light < 30    ? { status: 'Low',     color: '#c46e3c' }
              : env.light < 70    ? { status: 'Good',    color: '#4d8b6e' }
              :                     { status: 'Bright',  color: '#c49a3c' }

  const noise = env.noise == null ? WAITING
              : env.noise > 60    ? { status: 'Noisy',    color: '#c46e3c' }
              : env.noise > 30    ? { status: 'Moderate', color: '#c49a3c' }
              :                     { status: 'Quiet',    color: '#4d8b6e' }

  return { temp, hum, light, noise }
}

export default function EnvironmentCard() {
  const { environment, deviceConnected, darkMode } = useApp()
  const cls = classify(environment)

  const badgeStyle = DEMO_MODE
    ? { color: darkMode ? '#fcd34d' : '#92400e', background: darkMode ? 'rgba(251,191,36,0.15)' : 'rgba(251,191,36,0.1)' }
    : deviceConnected
    ? { color: darkMode ? '#6ee7b7' : '#3a7057', background: darkMode ? 'rgba(77,139,110,0.15)'  : 'rgba(77,139,110,0.1)' }
    : { color: '#9e9d98',                         background: darkMode ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)' }

  return (
    <div className="card dark:bg-dark-card p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="stat-label">Environment</p>
        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={badgeStyle}>
          {DEMO_MODE ? 'Demo' : deviceConnected ? 'Live' : 'Offline'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Metric
          icon={Thermometer}
          label="Temp"
          value={environment.temp != null ? environment.temp.toFixed(1) : '—'}
          unit="°C"
          status={cls.temp.status}
          color={cls.temp.color}
        />
        <Metric
          icon={Drop}
          label="Humidity"
          value={environment.humidity != null ? environment.humidity : '—'}
          unit="%"
          status={cls.hum.status}
          color={cls.hum.color}
        />
        <Metric
          icon={Sun}
          label="Light"
          value={environment.light != null ? environment.light : '—'}
          unit="%"
          status={cls.light.status}
          color={cls.light.color}
        />
        <Metric
          icon={SpeakerNone}
          label="Noise"
          value={environment.noise != null ? environment.noise : '—'}
          unit="dB"
          status={cls.noise.status}
          color={cls.noise.color}
        />
      </div>
    </div>
  )
}
