import { motion } from 'framer-motion'
import { ArrowRight, Download, Github, Linkedin, Mail, Play, Sparkles } from 'lucide-react'
import { profile } from '../data/profile.js'

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0 },
}

export default function Hero() {
  return (
    <section id="home" className="section-shell flex min-h-[92vh] items-center pt-28">
      <div className="grid w-full items-center gap-12 lg:grid-cols-[1.04fr_0.96fr]">
        <motion.div
          initial="hidden"
          animate="visible"
          transition={{ staggerChildren: 0.1, delayChildren: 0.08 }}
          className="max-w-3xl"
        >
          <motion.span variants={fadeUp} className="eyebrow">
            <Sparkles size={14} />
            Data Analytics + Full Stack
          </motion.span>
          <motion.h1
            variants={fadeUp}
            className="mt-5 font-display text-5xl font-bold leading-[1.04] text-white sm:text-6xl lg:text-7xl"
          >
            Hi, I&apos;m <span className="text-electric">{profile.name}</span>.
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 max-w-2xl text-xl font-semibold text-white/86 sm:text-2xl">
            {profile.title}
          </motion.p>
          <motion.p variants={fadeUp} className="mt-5 max-w-2xl text-base leading-8 text-white/68 sm:text-lg">
            {profile.shortBio}
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
            <a
              href="#projects"
              className="focus-ring inline-flex items-center gap-2 bg-electric px-5 py-3 text-sm font-black text-ink transition hover:bg-white"
              style={{ borderRadius: 8 }}
            >
              View My Work <ArrowRight size={18} />
            </a>
            <a
              href={profile.resumePath}
              download
              className="focus-ring inline-flex items-center gap-2 border border-gold/45 bg-gold/10 px-5 py-3 text-sm font-black text-gold transition hover:bg-gold/18"
              style={{ borderRadius: 8 }}
            >
              Download Resume <Download size={18} />
            </a>
            <a
              href="#contact"
              className="focus-ring inline-flex items-center gap-2 border border-line bg-white/[0.065] px-5 py-3 text-sm font-black text-white transition hover:bg-white/[0.12]"
              style={{ borderRadius: 8 }}
            >
              Contact Me <Mail size={18} />
            </a>
          </motion.div>

          <motion.div variants={fadeUp} className="mt-8 flex items-center gap-3">
            <SocialLink href={profile.github} label="GitHub">
              <Github size={18} />
            </SocialLink>
            <SocialLink href={profile.linkedin} label="LinkedIn">
              <Linkedin size={18} />
            </SocialLink>
            <SocialLink href={`mailto:${profile.email}`} label="Email">
              <Mail size={18} />
            </SocialLink>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 28 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.2 }}
          className="relative"
        >
          <ShowreelCard />
        </motion.div>
      </div>
    </section>
  )
}

function SocialLink({ href, label, children }) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noreferrer' : undefined}
      aria-label={label}
      className="focus-ring grid h-11 w-11 place-items-center border border-line bg-white/[0.06] text-white/78 transition hover:border-electric/45 hover:text-electric"
      style={{ borderRadius: 8 }}
    >
      {children}
    </a>
  )
}

function ShowreelCard() {
  return (
    <div className="glass-panel relative overflow-hidden p-4 sm:p-5">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric/80 to-transparent" />
      <div className="relative aspect-[16/10] overflow-hidden border border-white/10 bg-[#090b12]" style={{ borderRadius: 8 }}>
        <img
          src="/images/showreel-preview.svg"
          alt="Cinematic portfolio showreel preview with analytics, code, and dashboard visuals"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/76 via-black/18 to-transparent" />
        <a
          href="#projects"
          className="focus-ring absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center border border-white/30 bg-white/12 text-white shadow-glow backdrop-blur-xl transition hover:scale-105 hover:bg-white/20"
          style={{ borderRadius: 8 }}
          aria-label="Watch intro"
        >
          <Play size={28} fill="currentColor" />
        </a>
        <div className="absolute inset-x-5 bottom-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric">Portfolio Showreel</p>
          <p className="mt-2 text-2xl font-black text-white">Dashboards, code, and business insight.</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        {[
          ['Python', 'Analysis'],
          ['SQL', 'Insights'],
          ['React', 'Apps'],
        ].map(([title, label]) => (
          <div key={title} className="border border-line bg-white/[0.045] px-3 py-4" style={{ borderRadius: 8 }}>
            <p className="text-sm font-black text-white">{title}</p>
            <p className="mt-1 text-xs font-semibold text-white/52">{label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
