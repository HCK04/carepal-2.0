// Communicates with the PHP bridge that sits between the React app and the ESP32.
// All paths are relative — Vite proxies /api/* → http://localhost/CareBot/api/* in dev.

// Set to true to run the app without physical hardware (simulated sensor readings).
export const DEMO_MODE = true

const TIMEOUT_MS = 4000

function withTimeout(promise) {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Request timeout')), TIMEOUT_MS)
  )
  return Promise.race([promise, timeout])
}

// Baseline values for demo simulation
const DEMO_BASE = { temp: 25.2, humidity: 58, light: 62, noise: 28 }

// ── Read latest sensor data written by ESP32 ─────────────────────
export async function fetchSensorData() {
  if (DEMO_MODE) {
    return {
      temp:      parseFloat((DEMO_BASE.temp     + (Math.random() - 0.5) * 0.6).toFixed(1)),
      humidity:  Math.round (DEMO_BASE.humidity + (Math.random() - 0.5) * 4),
      light:     Math.round (DEMO_BASE.light    + (Math.random() - 0.5) * 8),
      noise:     Math.round (DEMO_BASE.noise    + (Math.random() - 0.5) * 10),
      presence:  true,
      btn1:      false,
      btn2:      false,
      btn2_long: false,
      updated_at: Date.now() / 1000,
    }
  }
  const res = await withTimeout(fetch('/api/sensor.php'))
  if (!res.ok) throw new Error(`Sensor fetch failed: ${res.status}`)
  return res.json()
}

// ── Push current app state so ESP32 can update LEDs + OLED ──────
export async function pushDeviceState(payload) {
  if (DEMO_MODE) return
  const res = await withTimeout(
    fetch('/api/state.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  )
  if (!res.ok) throw new Error(`State push failed: ${res.status}`)
}

// ── Build the state payload from app state ───────────────────────
// Maps emotion + session to RGB + OLED text + buzzer command

const EMOTION_RGB = {
  calm:        { r: 91,  g: 143, b: 168 },
  focused:     { r: 77,  g: 139, b: 110 },
  tired:       { r: 196, g: 154, b: 60  },
  anxious:     { r: 196, g: 110, b: 60  },
  overwhelmed: { r: 168, g: 84,  b: 112 },
}

const OLED_LINE2 = {
  calm:        'Relax & breathe',
  focused:     'Keep going',
  tired:       'Break soon',
  anxious:     'Breathe slowly',
  overwhelmed: 'Stop & rest now',
}

function fmtSeconds(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, '0')
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0')
  const s = String(sec % 60).padStart(2, '0')
  return `${h}:${m}:${s}`
}

export function buildStatePayload({
  mood,
  score,
  sessionRunning,
  sessionSeconds,
  breathingOpen,
  buzzer = 'none',
}) {
  const rgb    = EMOTION_RGB[mood] ?? EMOTION_RGB.focused
  const label  = mood.charAt(0).toUpperCase() + mood.slice(1)
  const detail = sessionRunning
    ? `${fmtSeconds(sessionSeconds)}`
    : OLED_LINE2[mood] ?? 'CarePal'

  return {
    ...rgb,
    line1:     label,
    line2:     detail,
    session:   sessionRunning,
    time:      sessionRunning ? fmtSeconds(sessionSeconds) : '',
    buzzer,
    breathing: breathingOpen,
  }
}
