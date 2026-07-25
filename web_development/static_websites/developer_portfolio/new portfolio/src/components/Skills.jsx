import { motion } from 'framer-motion'
import { BarChart3, Boxes, Code2, Database, Wrench } from 'lucide-react'
import SectionHeader from './SectionHeader.jsx'
import { skills } from '../data/skills.js'

const icons = {
  'Data Analytics': BarChart3,
  Programming: Code2,
  'Python Libraries': Boxes,
  'Web Development': Database,
  Tools: Wrench,
}

export default function Skills() {
  return (
    <section id="skills" className="section-shell">
      <SectionHeader
        eyebrow="Skills"
        title="Recruiter-friendly skills grouped by real work areas."
        copy="Clear categories make it easy to scan analytics capability, programming foundations, web development tools, and deployment readiness."
      />

      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {skills.map((group, index) => {
          const Icon = icons[group.category] ?? Code2
          return (
            <motion.article
              key={group.category}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.04 }}
              className="glass-panel p-5"
            >
              <div className="flex items-start gap-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center border border-electric/35 bg-electric/10 text-electric" style={{ borderRadius: 8 }}>
                  <Icon size={22} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">{group.category}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/58">{group.summary}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="border border-line bg-white/[0.06] px-3 py-2 text-xs font-bold text-white/74"
                    style={{ borderRadius: 8 }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}
