import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { SquaresFour, Timer, ChartLine } from '@phosphor-icons/react'
import { useApp } from '../../context/AppContext'

const NAV = [
  { to: '/dashboard', icon: SquaresFour, label: 'Home'    },
  { to: '/session',   icon: Timer,       label: 'Session' },
  { to: '/history',   icon: ChartLine,   label: 'History' },
]

export default function BottomNav() {
  const { sessionRunning, darkMode } = useApp()

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-30"
      style={{
        background: darkMode ? 'rgba(26,24,32,0.88)' : 'rgba(255,255,255,0.88)',
        backdropFilter: 'saturate(180%) blur(20px)',
        WebkitBackdropFilter: 'saturate(180%) blur(20px)',
        borderTop: darkMode
          ? '1px solid rgba(255,255,255,0.06)'
          : '1px solid rgba(0,0,0,0.06)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="relative flex items-stretch">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className="flex-1 relative">
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute top-0 left-4 right-4 h-[2px] rounded-full bg-sage-400"
                    transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  />
                )}

                <motion.div
                  className="flex flex-col items-center gap-[5px] py-3 px-2"
                  whileTap={{ scale: 0.84 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                >
                  <div className="relative">
                    <Icon
                      size={22}
                      weight={isActive ? 'fill' : 'regular'}
                      style={{
                        color: isActive
                          ? '#4d8b6e'
                          : darkMode ? 'rgba(255,255,255,0.28)' : '#b0afa9',
                        transition: 'color 0.2s',
                      }}
                    />
                    {to === '/session' && sessionRunning && (
                      <motion.span
                        animate={{ scale: [1, 1.4, 1], opacity: [1, 0.55, 1] }}
                        transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                        className="absolute -top-0.5 -right-0.5 w-[7px] h-[7px] rounded-full bg-sage-400 block"
                      />
                    )}
                  </div>

                  <span
                    className="text-[10px] font-medium tracking-tight leading-none"
                    style={{
                      color: isActive
                        ? '#4d8b6e'
                        : darkMode ? 'rgba(255,255,255,0.28)' : '#b0afa9',
                      transition: 'color 0.2s',
                    }}
                  >
                    {label}
                  </span>
                </motion.div>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
