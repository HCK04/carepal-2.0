import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import {
  loadMoodHistory,    saveMoodHistory,
  loadSessionHistory, saveSessionHistory,
  loadStreak,         saveStreak,
  loadSettings,       saveSettings,
  computeStreak,
  buildMoodEntry,
  buildSessionEntry,
} from '../services/storage'
import { fetchSensorData, pushDeviceState, buildStatePayload } from '../services/espApi'

const AppContext = createContext(null)

const SUGGESTIONS = [
  { id: 1, category: 'break',    text: "You've been studying for a while. A short walk will restore focus." },
  { id: 2, category: 'water',    text: "Stay hydrated — drink a glass of water before your next session." },
  { id: 3, category: 'breathe',  text: "Your stress level is rising. Try a 4-7-8 breathing cycle." },
  { id: 4, category: 'stretch',  text: "Your posture matters. Stand up and stretch your back for 2 minutes." },
  { id: 5, category: 'lighting', text: "Low light detected. Turn on your desk lamp to reduce eye strain." },
  { id: 6, category: 'temp',     text: "Your room is warm. Consider opening a window to cool down." },
]

export function getEmotionFromScore(score) {
  if (score <= 3)  return 'calm'
  if (score <= 5)  return 'focused'
  if (score <= 7)  return 'tired'
  if (score <= 9)  return 'anxious'
  return 'overwhelmed'
}

export function getEmotionColor(emotion) {
  const map = {
    calm:        '#5b8fa8',
    focused:     '#4d8b6e',
    tired:       '#c49a3c',
    anxious:     '#c46e3c',
    overwhelmed: '#a85470',
  }
  return map[emotion] ?? map.focused
}

export function getEmotionLabel(emotion) {
  const map = {
    calm: 'Calm', focused: 'Focused', tired: 'Tired',
    anxious: 'Anxious', overwhelmed: 'Overwhelmed',
  }
  return map[emotion] ?? 'Focused'
}

export function AppProvider({ children }) {
  // ── Persisted settings ─────────────────────────────────────────
  const settings0 = loadSettings()
  const [darkMode,      setDarkModeState]    = useState(settings0.darkMode)
  const [pomodoroMode,  setPomodoroModeState]= useState(settings0.pomodoroMode)

  // ── Persisted data ─────────────────────────────────────────────
  const [moodHistory,    setMoodHistory]    = useState(() => loadMoodHistory())
  const [sessionHistory, setSessionHistory] = useState(() => loadSessionHistory())
  const [streak,         setStreak]         = useState(() => loadStreak())

  // ── Session state ──────────────────────────────────────────────
  const [stressScore,    setStressScore]    = useState(5)
  const [currentMood,    setCurrentMood]    = useState('focused')
  const [sessionRunning, setSessionRunning] = useState(false)
  const [sessionSeconds, setSessionSeconds] = useState(0)
  const [breakCount,     setBreakCount]     = useState(0)
  const [pomodoroPhase,  setPomodoroPhase]  = useState('work')
  const [pomodoroSeconds,setPomodoroSeconds]= useState(25 * 60)

  // ── UI state ───────────────────────────────────────────────────
  const [suggestion,   setSuggestion]  = useState(SUGGESTIONS[0])
  const [breathingOpen,setBreathingOpen]= useState(false)
  const [checkInOpen,  setCheckInOpen] = useState(false)
  const [buzzerCmd,    setBuzzerCmd]   = useState('none')

  // ── ESP32 / environment state ──────────────────────────────────
  const [sensorRaw,     setSensorRaw]     = useState(null)
  const [environment,   setEnvironment]   = useState({ temp: null, humidity: null, light: null, noise: null })
  const [deviceConnected,setDeviceConnected]= useState(false)

  // ── Stable refs (avoid stale closures in intervals) ───────────
  const sessionSecondsRef   = useRef(0)
  const sessionRunningRef   = useRef(false)
  const currentMoodRef      = useRef('focused')
  const stressScoreRef      = useRef(5)
  const breathingOpenRef    = useRef(false)
  const prevBtnsRef         = useRef({ btn1: false, btn2: false, btn2_long: false })
  const lastPresenceRef     = useRef(Date.now())
  const prevPomodoroPhaseRef= useRef('work')
  const sessionScoreAccum   = useRef([])

  // Function refs so polling effect can call them without re-subscribing
  const startSessionRef = useRef(null)
  const stopSessionRef  = useRef(null)
  const logBreakRef     = useRef(null)

  // Keep refs in sync
  useEffect(() => { sessionSecondsRef.current  = sessionSeconds }, [sessionSeconds])
  useEffect(() => { sessionRunningRef.current  = sessionRunning }, [sessionRunning])
  useEffect(() => { currentMoodRef.current     = currentMood   }, [currentMood])
  useEffect(() => { stressScoreRef.current     = stressScore   }, [stressScore])
  useEffect(() => { breathingOpenRef.current   = breathingOpen }, [breathingOpen])

  // ── Dark mode ─────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  // ── Persist settings ──────────────────────────────────────────
  const setDarkMode = useCallback((val) => {
    const next = typeof val === 'function' ? val(darkMode) : val
    setDarkModeState(next)
    saveSettings({ darkMode: next, pomodoroMode })
  }, [darkMode, pomodoroMode])

  const setPomodoroMode = useCallback((val) => {
    const next = typeof val === 'function' ? val(pomodoroMode) : val
    setPomodoroModeState(next)
    saveSettings({ darkMode, pomodoroMode: next })
  }, [darkMode, pomodoroMode])

  // ── Session timer ─────────────────────────────────────────────
  useEffect(() => {
    if (!sessionRunning) return
    const id = setInterval(() => setSessionSeconds(s => s + 1), 1000)
    return () => clearInterval(id)
  }, [sessionRunning])

  // ── Pomodoro timer ────────────────────────────────────────────
  useEffect(() => {
    if (!sessionRunning || !pomodoroMode) return
    const id = setInterval(() => {
      setPomodoroSeconds(s => {
        if (s <= 1) {
          setPomodoroPhase(p => p === 'work' ? 'break' : 'work')
          return pomodoroPhase === 'work' ? 5 * 60 : 25 * 60
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [sessionRunning, pomodoroMode, pomodoroPhase])

  // ── Break reminder every 45 min ───────────────────────────────
  useEffect(() => {
    if (!sessionRunning) return
    const id = setInterval(() => {
      const mins = Math.floor(sessionSecondsRef.current / 60)
      if (mins > 0 && mins % 45 === 0) {
        setBuzzerCmd('break')
        setSuggestion(SUGGESTIONS[0]) // break suggestion
      }
    }, 60000)
    return () => clearInterval(id)
  }, [sessionRunning])

  // ── Pomodoro phase → buzzer ───────────────────────────────────
  useEffect(() => {
    if (pomodoroPhase === prevPomodoroPhaseRef.current) return
    prevPomodoroPhaseRef.current = pomodoroPhase
    if (sessionRunning) setBuzzerCmd('pomodoro')
  }, [pomodoroPhase, sessionRunning])

  // ── Auto-clear buzzer after 6s ────────────────────────────────
  useEffect(() => {
    if (buzzerCmd === 'none') return
    const id = setTimeout(() => setBuzzerCmd('none'), 6000)
    return () => clearTimeout(id)
  }, [buzzerCmd])

  // ── Session controls ──────────────────────────────────────────
  const startSession = useCallback(() => {
    setSessionRunning(true)
    setSessionSeconds(0)
    setBreakCount(0)
    sessionScoreAccum.current = []
    lastPresenceRef.current   = Date.now()
    if (pomodoroMode) {
      setPomodoroPhase('work')
      setPomodoroSeconds(25 * 60)
    }
  }, [pomodoroMode])

  const stopSession = useCallback(() => {
    if (sessionSecondsRef.current < 30) { setSessionRunning(false); return }

    const scores   = sessionScoreAccum.current
    const avgScore = scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : stressScoreRef.current

    const entry = buildSessionEntry(
      sessionSecondsRef.current, breakCount, avgScore, currentMoodRef.current
    )

    setSessionHistory(prev => {
      const next = [entry, ...prev]
      saveSessionHistory(next)
      return next
    })

    const today = new Date().toISOString().slice(0, 10)
    setMoodHistory(prev => {
      const next = prev.map(e =>
        new Date(e.timestamp).toISOString().slice(0, 10) === today
          ? { ...e, sessions: (e.sessions ?? 0) + 1 }
          : e
      )
      saveMoodHistory(next)
      return next
    })

    setStreak(prev => {
      const next = computeStreak(prev)
      saveStreak(next)
      return next
    })

    setSessionRunning(false)
  }, [breakCount])

  const logBreak = useCallback(() => setBreakCount(c => c + 1), [])

  // Keep function refs current
  useEffect(() => { startSessionRef.current = startSession }, [startSession])
  useEffect(() => { stopSessionRef.current  = stopSession  }, [stopSession])
  useEffect(() => { logBreakRef.current     = logBreak     }, [logBreak])

  // ── Mood check-in ─────────────────────────────────────────────
  const logMood = useCallback((mood, score, energy = 3, note = '') => {
    setCurrentMood(mood)
    setStressScore(score)
    sessionScoreAccum.current.push(score)
    setMoodHistory(prev => {
      const next = buildMoodEntry(mood, score, energy, note, prev)
      saveMoodHistory(next)
      return next
    })
    setCheckInOpen(false)
  }, [])

  // ── Suggestions ───────────────────────────────────────────────
  const rotateSuggestion = useCallback(() => {
    setSuggestion(prev => {
      const idx = SUGGESTIONS.findIndex(s => s.id === prev.id)
      return SUGGESTIONS[(idx + 1) % SUGGESTIONS.length]
    })
  }, [])

  // ── ESP32 sensor polling (every 5s) ───────────────────────────
  useEffect(() => {
    const poll = async () => {
      try {
        const data = await fetchSensorData()
        setSensorRaw(data)
      } catch {
        // Device offline — mark disconnected but don't crash
        setDeviceConnected(false)
      }
    }
    poll()
    const id = setInterval(poll, 5000)
    return () => clearInterval(id)
  }, [])

  // ── Process incoming sensor data ──────────────────────────────
  useEffect(() => {
    if (!sensorRaw) return

    // Update live environment (only overwrite nulls with real values)
    setEnvironment(prev => ({
      temp:     sensorRaw.temp     != null ? Number(sensorRaw.temp.toFixed(1))  : prev.temp,
      humidity: sensorRaw.humidity != null ? Math.round(sensorRaw.humidity)     : prev.humidity,
      light:    sensorRaw.light    != null ? Math.round(sensorRaw.light)        : prev.light,
      noise:    sensorRaw.noise    != null ? Math.round(sensorRaw.noise)        : prev.noise,
    }))

    // Freshness — updated within last 15s
    const ageSeconds = Date.now() / 1000 - (sensorRaw.updated_at ?? 0)
    setDeviceConnected(ageSeconds < 15)

    // Environment-aware suggestions
    if (sensorRaw.light != null && sensorRaw.light < 30) {
      setSuggestion(SUGGESTIONS[4]) // lighting
    } else if (sensorRaw.temp != null && sensorRaw.temp > 27) {
      setSuggestion(SUGGESTIONS[5]) // temp
    }

    // Presence tracking
    if (sensorRaw.presence) lastPresenceRef.current = Date.now()

    // Auto-pause: no presence for 3+ minutes during a session
    const absenceMs = Date.now() - lastPresenceRef.current
    if (sessionRunningRef.current && absenceMs > 3 * 60 * 1000) {
      stopSessionRef.current?.()
    }

    // Button events — rising edge only (ignore held state)
    const prev = prevBtnsRef.current

    if (sensorRaw.btn1 && !prev.btn1) {
      // Button 1: toggle session
      if (sessionRunningRef.current) stopSessionRef.current?.()
      else startSessionRef.current?.()
    }

    if (sensorRaw.btn2 && !prev.btn2) {
      // Button 2 single press: log break or open breathing
      if (sessionRunningRef.current) logBreakRef.current?.()
      else setBreathingOpen(true)
    }

    if (sensorRaw.btn2_long && !prev.btn2_long) {
      // Button 2 long press: overwhelmed emergency mode
      setCurrentMood('overwhelmed')
      setStressScore(10)
      setBuzzerCmd('alert')
      setBreathingOpen(true)
    }

    prevBtnsRef.current = {
      btn1:      !!sensorRaw.btn1,
      btn2:      !!sensorRaw.btn2,
      btn2_long: !!sensorRaw.btn2_long,
    }
  }, [sensorRaw])

  // ── Push state to ESP32 on meaningful changes ─────────────────
  useEffect(() => {
    pushDeviceState(buildStatePayload({
      mood:           currentMood,
      score:          stressScore,
      sessionRunning,
      sessionSeconds: sessionSecondsRef.current,
      breathingOpen,
      buzzer:         buzzerCmd,
    })).catch(() => {})
  }, [currentMood, stressScore, sessionRunning, breathingOpen, buzzerCmd])

  // ── Periodic push to keep OLED timer live (every 30s) ────────
  useEffect(() => {
    if (!sessionRunning) return
    const id = setInterval(() => {
      pushDeviceState(buildStatePayload({
        mood:           currentMoodRef.current,
        score:          stressScoreRef.current,
        sessionRunning: true,
        sessionSeconds: sessionSecondsRef.current,
        breathingOpen:  breathingOpenRef.current,
        buzzer:         'none',
      })).catch(() => {})
    }, 30000)
    return () => clearInterval(id)
  }, [sessionRunning])

  // ── Clear all data ────────────────────────────────────────────
  const clearAllData = useCallback(() => {
    localStorage.removeItem('carepal_mood_history')
    localStorage.removeItem('carepal_session_history')
    localStorage.removeItem('carepal_streak')
    setMoodHistory(loadMoodHistory())
    setSessionHistory(loadSessionHistory())
    setStreak(loadStreak())
  }, [])

  return (
    <AppContext.Provider value={{
      darkMode, setDarkMode,
      stressScore, setStressScore,
      currentMood, setCurrentMood,
      sessionRunning, startSession, stopSession,
      sessionSeconds,
      breakCount, logBreak,
      pomodoroMode, setPomodoroMode,
      pomodoroPhase, pomodoroSeconds,
      environment,
      deviceConnected,
      moodHistory,
      sessionHistory,
      suggestion, rotateSuggestion, setSuggestion,
      breathingOpen, setBreathingOpen,
      checkInOpen, setCheckInOpen,
      buzzerCmd, setBuzzerCmd,
      streak: streak.count,
      logMood,
      clearAllData,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be inside AppProvider')
  return ctx
}
