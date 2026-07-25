import { motion } from 'framer-motion'
import { BarChart3, Code2, Database, GraduationCap } from 'lucide-react'
import SectionHeader from './SectionHeader.jsx'
import { profile } from '../data/profile.js'

const stats = [
  { label: 'Core Focus', value: 'Analytics', icon: BarChart3 },
  { label: 'Backend Logic', value: 'SQL + Node', icon: Database },
  { label: 'Frontend Craft', value: 'React UI', icon: Code2 },
  { label: 'Mindset', value: 'Learning', icon: GraduationCap },
]

export default function About() {
  return (
    <section id="about" className="section-shell">
      <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
        >
          <SectionHeader
            eyebrow="About"
            title="A practical builder with a data-first mindset."
            copy={profile.about}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="glass-panel p-5 sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="quiet-panel p-5">
                <Icon className="text-electric" size={24} aria-hidden="true" />
                <p className="mt-6 text-sm font-semibold text-white/52">{label}</p>
                <p className="mt-1 text-xl font-black text-white">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 border border-line bg-gradient-to-br from-white/[0.075] to-white/[0.035] p-5" style={{ borderRadius: 8 }}>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-gold">Career Direction</p>
            <p className="mt-3 text-lg font-semibold leading-8 text-white/82">
              Data Analyst, Business Analyst, Python Developer, SQL Developer, and Full Stack Web Development Intern roles.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
