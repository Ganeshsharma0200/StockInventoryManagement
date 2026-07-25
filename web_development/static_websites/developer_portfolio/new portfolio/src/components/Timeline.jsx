import { motion } from 'framer-motion'
import { Award, CheckCircle2 } from 'lucide-react'
import SectionHeader from './SectionHeader.jsx'
import { certificates, timeline } from '../data/timeline.js'

export default function Timeline() {
  return (
    <section id="timeline" className="section-shell">
      <SectionHeader
        eyebrow="Timeline"
        title="A visible learning journey from fundamentals to job-ready projects."
        copy="The timeline keeps the growth story simple: programming, analytics, dashboards, web projects, and professional preparation."
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-panel p-5 sm:p-6">
          <div className="relative space-y-4">
            <div className="absolute bottom-3 left-[17px] top-3 w-px bg-gradient-to-b from-electric via-gold to-ember" />
            {timeline.map((item, index) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
                className="relative flex gap-4"
              >
                <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center border border-electric/35 bg-ink text-electric" style={{ borderRadius: 8 }}>
                  <CheckCircle2 size={18} />
                </span>
                <div className="quiet-panel flex-1 p-4">
                  <p className="text-sm font-bold text-white/78">{item}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          {certificates.map((certificate, index) => (
            <motion.article
              key={certificate.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
              className="glass-panel p-5"
            >
              <Award className="text-gold" size={24} />
              <h3 className="mt-5 text-xl font-black text-white">{certificate.name}</h3>
              <p className="mt-2 text-sm font-semibold text-electric">{certificate.provider}</p>
              <p className="mt-3 text-sm text-white/56">{certificate.duration}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
