import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import WelcomeHero     from '../components/dashboard/WelcomeHero'
import StressRing      from '../components/dashboard/StressRing'
import SessionCard     from '../components/dashboard/SessionCard'
import EnvironmentCard from '../components/dashboard/EnvironmentCard'
import WellnessCard    from '../components/dashboard/WellnessCard'
import MoodChart       from '../components/dashboard/MoodChart'

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
}
const item = {
  hidden: { opacity: 0, y: 22, scale: 0.97 },
  show:   { opacity: 1, y: 0,  scale: 1,
            transition: { duration: 0.5, ease: [0.32, 0.72, 0, 1] } },
}

export default function Dashboard() {
  const { setCheckInOpen } = useApp()

  return (
    <div className="p-4 md:p-7 max-w-[1100px] mx-auto">
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-6"
      >
        {/* Welcome hero */}
        <motion.div variants={item}>
          <WelcomeHero onCheckIn={() => setCheckInOpen(true)} />
        </motion.div>

        {/* Row 1 — Stress (2fr) + Session (3fr) */}
        <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-5 gap-5">
          <motion.div className="md:col-span-2"
            whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
            <StressRing />
          </motion.div>
          <motion.div className="md:col-span-3"
            whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
            <SessionCard />
          </motion.div>
        </motion.div>

        {/* Row 2 — Wellness (3fr) + Environment (2fr) */}
        <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-5 gap-5">
          <motion.div className="md:col-span-3"
            whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
            <WellnessCard />
          </motion.div>
          <motion.div className="md:col-span-2"
            whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
            <EnvironmentCard />
          </motion.div>
        </motion.div>

        {/* Row 3 — Full-width mood chart */}
        <motion.div variants={item}>
          <MoodChart />
        </motion.div>
      </motion.div>
    </div>
  )
}
