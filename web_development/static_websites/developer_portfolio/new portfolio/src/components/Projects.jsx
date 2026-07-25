import { motion } from 'framer-motion'
import { ExternalLink, Github, Target } from 'lucide-react'
import SectionHeader from './SectionHeader.jsx'
import { projects } from '../data/projects.js'

export default function Projects() {
  return (
    <section id="projects" className="section-shell">
      <SectionHeader
        eyebrow="Projects"
        title="Practical work across analytics, SQL, Python, and web apps."
        copy="Each project is written to show the problem solved, tools used, and key features a recruiter can evaluate quickly."
      />

      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {projects.map((project, index) => (
          <motion.article
            key={project.title}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
            className="glass-panel group overflow-hidden"
          >
            <div className="overflow-hidden border-b border-line bg-black/20">
              <img
                src={project.image}
                alt={`${project.title} preview`}
                className="h-56 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                loading="lazy"
              />
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="border border-electric/35 bg-electric/10 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-electric" style={{ borderRadius: 8 }}>
                  {project.category}
                </span>
                {project.tools.map((tool) => (
                  <span key={tool} className="text-xs font-bold text-white/52">
                    {tool}
                  </span>
                ))}
              </div>

              <h3 className="mt-4 text-2xl font-black text-white">{project.title}</h3>
              <p className="mt-3 text-sm leading-7 text-white/66">{project.description}</p>

              <div className="mt-5 border border-line bg-white/[0.045] p-4" style={{ borderRadius: 8 }}>
                <div className="flex gap-3">
                  <Target className="mt-1 shrink-0 text-gold" size={18} />
                  <p className="text-sm leading-6 text-white/72">{project.problem}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {project.features.map((feature) => (
                  <span key={feature} className="border border-line bg-white/[0.055] px-3 py-2 text-xs font-semibold text-white/68" style={{ borderRadius: 8 }}>
                    {feature}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <ProjectLink href={project.github} icon={Github} label="GitHub" />
                <ProjectLink href={project.live} icon={ExternalLink} label="Live Demo" />
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  )
}

function ProjectLink({ href, icon: Icon, label }) {
  const unavailable = href === '#'
  return (
    <a
      href={href}
      aria-disabled={unavailable}
      onClick={(event) => {
        if (unavailable) event.preventDefault()
      }}
      className={`focus-ring inline-flex items-center gap-2 border px-4 py-2 text-sm font-black transition ${
        unavailable
          ? 'cursor-not-allowed border-line bg-white/[0.035] text-white/38'
          : 'border-line bg-white/[0.06] text-white hover:border-electric/45 hover:text-electric'
      }`}
      style={{ borderRadius: 8 }}
      target={!unavailable ? '_blank' : undefined}
      rel={!unavailable ? 'noreferrer' : undefined}
    >
      {label} <Icon size={17} />
    </a>
  )
}
