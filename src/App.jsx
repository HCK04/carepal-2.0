import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AppProvider } from './context/AppContext'
import Sidebar from './components/layout/Sidebar'
import BottomNav from './components/layout/BottomNav'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import Session from './pages/Session'
import History from './pages/History'
import MoodCheckIn from './components/shared/MoodCheckIn'
import BreathingExercise from './components/session/BreathingExercise'

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1, y: 0,
    transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] },
  },
  exit: {
    opacity: 0, y: -6,
    transition: { duration: 0.16, ease: [0.32, 0.72, 0, 1] },
  },
}

function AppRoutes() {
  const location = useLocation()
  const isLanding = location.pathname === '/'

  return (
    <>
      {!isLanding && <Sidebar />}

      <div
        className={[
          'flex-1 overflow-y-auto overscroll-none',
          !isLanding
            ? 'pb-[calc(68px+env(safe-area-inset-bottom))] md:pb-0'
            : '',
        ].join(' ')}
      >
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={
              <motion.div {...pageVariants}>
                <Dashboard />
              </motion.div>
            } />
            <Route path="/session" element={
              <motion.div {...pageVariants}>
                <Session />
              </motion.div>
            } />
            <Route path="/history" element={
              <motion.div {...pageVariants}>
                <History />
              </motion.div>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </div>

      {!isLanding && <BottomNav />}
      <MoodCheckIn />
      <BreathingExercise />
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <div className="flex h-[100dvh] bg-surface-base dark:bg-dark-base overflow-hidden">
          <AppRoutes />
        </div>
      </HashRouter>
    </AppProvider>
  )
}
