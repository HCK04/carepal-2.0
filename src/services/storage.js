const KEYS = {
  MOOD_HISTORY:    'carepal_mood_history',
  SESSION_HISTORY: 'carepal_session_history',
  STREAK:          'carepal_streak',
  SETTINGS:        'carepal_settings',
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or unavailable — fail silently
  }
}

// ── Mood history ────────────────────────────────────────────────

function daysAgo(n) {
  const ts = Date.now() - n * 86400000
  return { ts, label: new Date(ts).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }) }
}

const SEED_MOOD = (() => {
  const rows = [
    { n: 13, score: 3, mood: 'calm',    energy: 4, sessions: 2 },
    { n: 12, score: 5, mood: 'focused', energy: 3, sessions: 3 },
    { n: 11, score: 7, mood: 'tired',   energy: 2, sessions: 2 },
    { n: 10, score: 4, mood: 'focused', energy: 4, sessions: 3 },
    { n:  9, score: 2, mood: 'calm',    energy: 5, sessions: 1 },
    { n:  8, score: 6, mood: 'tired',   energy: 2, sessions: 2 },
    { n:  7, score: 9, mood: 'anxious', energy: 1, sessions: 4 },
    { n:  6, score: 5, mood: 'focused', energy: 3, sessions: 3 },
    { n:  5, score: 3, mood: 'calm',    energy: 4, sessions: 2 },
    { n:  4, score: 4, mood: 'focused', energy: 4, sessions: 3 },
    { n:  3, score: 7, mood: 'tired',   energy: 2, sessions: 2 },
    { n:  2, score: 6, mood: 'tired',   energy: 2, sessions: 3 },
    { n:  1, score: 4, mood: 'focused', energy: 3, sessions: 3 },
  ]
  return rows.map((r, i) => {
    const { ts, label } = daysAgo(r.n)
    return { id: i + 1, date: label, timestamp: ts, score: r.score, mood: r.mood, energy: r.energy, note: '', sessions: r.sessions }
  })
})()

const SEED_SESSIONS = (() => {
  const rows = [
    { n: 1, duration: 8100,  breaks: 3, avgScore: 5, mood: 'focused' },
    { n: 2, duration: 9600,  breaks: 2, avgScore: 6, mood: 'tired'   },
    { n: 3, duration: 7200,  breaks: 2, avgScore: 7, mood: 'tired'   },
    { n: 4, duration: 5400,  breaks: 3, avgScore: 4, mood: 'focused' },
    { n: 5, duration: 4500,  breaks: 2, avgScore: 3, mood: 'calm'    },
    { n: 6, duration: 8700,  breaks: 3, avgScore: 5, mood: 'focused' },
    { n: 7, duration: 12600, breaks: 1, avgScore: 9, mood: 'anxious' },
  ]
  return rows.map((r, i) => {
    const { ts, label } = daysAgo(r.n)
    return { id: i + 1, date: label, timestamp: ts, duration: r.duration, breaks: r.breaks, avgScore: r.avgScore, mood: r.mood }
  })
})()

const SEED_STREAK = { count: 7, lastDate: toDateKey(Date.now() - 86400000) }

function toDateKey(ts) {
  return new Date(ts).toISOString().slice(0, 10) // 'YYYY-MM-DD'
}

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })
}

// ── Public API ───────────────────────────────────────────────────

export function loadMoodHistory() {
  return load(KEYS.MOOD_HISTORY, null) ?? (save(KEYS.MOOD_HISTORY, SEED_MOOD), SEED_MOOD)
}

export function saveMoodHistory(history) {
  save(KEYS.MOOD_HISTORY, history)
}

export function loadSessionHistory() {
  return load(KEYS.SESSION_HISTORY, null) ?? (save(KEYS.SESSION_HISTORY, SEED_SESSIONS), SEED_SESSIONS)
}

export function saveSessionHistory(history) {
  save(KEYS.SESSION_HISTORY, history)
}

export function loadStreak() {
  return load(KEYS.STREAK, null) ?? (save(KEYS.STREAK, SEED_STREAK), SEED_STREAK)
}

export function saveStreak(streak) {
  save(KEYS.STREAK, streak)
}

export function loadSettings() {
  return load(KEYS.SETTINGS, { darkMode: true, pomodoroMode: false })
}

export function saveSettings(settings) {
  save(KEYS.SETTINGS, settings)
}

// ── Streak logic ─────────────────────────────────────────────────

export function computeStreak(current) {
  const today     = todayKey()
  const yesterday = toDateKey(Date.now() - 86400000)

  if (current.lastDate === today) {
    return current // already counted today
  }
  if (current.lastDate === yesterday) {
    return { count: current.count + 1, lastDate: today }
  }
  return { count: 1, lastDate: today } // streak broken
}

// ── Mood entry builder ────────────────────────────────────────────

export function buildMoodEntry(mood, score, energy, note, existingHistory) {
  const now     = Date.now()
  const today   = todayKey()
  const existing = existingHistory.find(
    e => toDateKey(e.timestamp) === today
  )

  if (existing) {
    // update today's entry in place
    return existingHistory.map(e =>
      toDateKey(e.timestamp) === today
        ? { ...e, mood, score, energy, note }
        : e
    )
  }

  const entry = {
    id:        now,
    date:      formatDate(now),
    timestamp: now,
    score,
    mood,
    energy,
    note,
    sessions:  0,
  }
  return [...existingHistory, entry]
}

// ── Session entry builder ─────────────────────────────────────────

export function buildSessionEntry(seconds, breaks, avgScore, mood) {
  const now = Date.now()
  return {
    id:        now,
    date:      formatDate(now),
    timestamp: now,
    duration:  seconds,
    breaks,
    avgScore,
    mood,
  }
}
