import { Github, Linkedin, Mail } from 'lucide-react'
import { navItems, profile } from '../data/profile.js'

export default function Footer() {
  return (
    <footer className="relative border-t border-line bg-black/22">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="font-display text-lg font-bold text-white">{profile.name}</p>
          <p className="mt-1 text-sm font-semibold text-white/50">{profile.title}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="focus-ring rounded-sm text-sm font-semibold text-white/52 transition hover:text-white">
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex gap-2">
          <FooterIcon href={profile.github} label="GitHub" icon={Github} />
          <FooterIcon href={profile.linkedin} label="LinkedIn" icon={Linkedin} />
          <FooterIcon href={`mailto:${profile.email}`} label="Email" icon={Mail} />
        </div>
      </div>
    </footer>
  )
}

function FooterIcon({ href, label, icon: Icon }) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noreferrer' : undefined}
      aria-label={label}
      className="focus-ring grid h-10 w-10 place-items-center border border-line bg-white/[0.055] text-white/68 transition hover:border-electric/45 hover:text-electric"
      style={{ borderRadius: 8 }}
    >
      <Icon size={18} />
    </a>
  )
}
