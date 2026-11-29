'use client'

import { useState, useEffect } from 'react'
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { LandingNavbar } from './LandingNavbar'
import { LandingHero } from './LandingHero'
import { LandingTrust } from './LandingTrust'
import { LandingServices } from './LandingServices'
import { LandingIncidentTimeline } from './LandingIncidentTimeline'
import { LandingGetStarted } from './LandingGetStarted'
import { LandingFooter } from './LandingFooter'

export function LandingPage() {
  const { scrollYProgress, scrollY } = useScroll()
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setShowScrollTop(latest > 300)
    })
  }, [scrollY])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <div className="min-h-screen bg-slate-900 font-sans selection:bg-[#00b894]/30 selection:text-white">
      {/* ── High-Class Luminous Scroll Progress Indicator ── */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#00b894] via-[#00cec9] to-blue-500 origin-left z-[100] shadow-[0_0_12px_#00b894]"
        style={{ scaleX }}
      />

      {/* ── Navbar ── */}
      <LandingNavbar />

      {/* ── Main Landing Page Content with Repeating Scroll Animations ── */}
      <main className="relative flex flex-col">
        <LandingHero />
        <LandingTrust />
        <LandingServices />
        <LandingIncidentTimeline />
        <LandingGetStarted />
      </main>

      {/* ── Floating Scroll to Top Button (re-trigger animations easily) ── */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-50 p-3 rounded-full bg-[#00b894] hover:bg-[#00a383] text-slate-950 font-bold shadow-xl shadow-[#00b894]/30 border border-emerald-300/40 cursor-pointer transition-colors"
            title="Scroll to Top"
            aria-label="Scroll to top"
          >
            <ArrowUp className="size-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Footer ── */}
      <LandingFooter />
    </div>
  )
}
