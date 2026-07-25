import { motion } from 'framer-motion'
import { Download, ExternalLink, FileText } from 'lucide-react'
import SectionHeader from './SectionHeader.jsx'
import { profile } from '../data/profile.js'

export default function Resume() {
  return (
    <section id="resume" className="section-shell">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <SectionHeader
          eyebrow="Resume"
          title="Resume access kept clear for fast recruiter review."
          copy="Download the PDF, open it in a new tab, or jump straight to contact when an opportunity fits."
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="glass-panel p-5 sm:p-6"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center border border-gold/35 bg-gold/10 text-gold" style={{ borderRadius: 8 }}>
                <FileText size={28} />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">Goku_Kumar_Resume.pdf</h3>
                <p className="mt-1 text-sm font-semibold text-white/52">Last updated: May 2026</p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a
              href={profile.resumePath}
              download
              className="focus-ring inline-flex items-center justify-center gap-2 bg-gold px-5 py-3 text-sm font-black text-ink transition hover:bg-white"
              style={{ borderRadius: 8 }}
            >
              Download Resume <Download size={18} />
            </a>
            <a
              href={profile.resumePath}
              target="_blank"
              rel="noreferrer"
              className="focus-ring inline-flex items-center justify-center gap-2 border border-line bg-white/[0.06] px-5 py-3 text-sm font-black text-white transition hover:bg-white/[0.12]"
              style={{ borderRadius: 8 }}
            >
              Open Resume <ExternalLink size={18} />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
