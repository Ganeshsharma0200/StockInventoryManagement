import { useState } from 'react'
import { motion } from 'framer-motion'
import { Github, Linkedin, Mail, Send } from 'lucide-react'
import SectionHeader from './SectionHeader.jsx'
import { profile } from '../data/profile.js'

const initialForm = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

export default function Contact() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setSent(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    const body = [`Name: ${form.name}`, `Email: ${form.email}`, '', form.message].join('\n')

    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
    setForm(initialForm)
  }

  return (
    <section id="contact" className="section-shell">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHeader
            eyebrow="Contact"
            title="Let’s connect and build something useful."
            copy="I am open to internship, entry-level job, freelance, and project collaboration opportunities."
          />

          <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <ContactLink href={`mailto:${profile.email}`} label={profile.email} icon={Mail} />
            <ContactLink href={profile.linkedin} label="LinkedIn" icon={Linkedin} />
            <ContactLink href={profile.github} label="GitHub" icon={Github} />
          </div>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="glass-panel grid gap-4 p-5 sm:p-6"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Name"
              name="name"
              value={form.name}
              onChange={updateField}
              error={errors.name}
              autoComplete="name"
            />
            <Field
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              error={errors.email}
              autoComplete="email"
            />
          </div>
          <Field
            label="Subject"
            name="subject"
            value={form.subject}
            onChange={updateField}
            error={errors.subject}
          />
          <Field
            label="Message"
            name="message"
            value={form.message}
            onChange={updateField}
            error={errors.message}
            multiline
          />

          <button
            type="submit"
            className="focus-ring inline-flex items-center justify-center gap-2 bg-electric px-5 py-3 text-sm font-black text-ink transition hover:bg-white"
            style={{ borderRadius: 8 }}
          >
            Send Message <Send size={18} />
          </button>
          {sent ? <p className="text-sm font-semibold text-gold">Email draft is ready.</p> : null}
        </motion.form>
      </div>
    </section>
  )
}

function validate(values) {
  const nextErrors = {}
  if (!values.name.trim()) nextErrors.name = 'Name is required.'
  if (!values.subject.trim()) nextErrors.subject = 'Subject is required.'
  if (!values.message.trim()) nextErrors.message = 'Message is required.'
  if (!values.email.trim()) {
    nextErrors.email = 'Email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    nextErrors.email = 'Enter a valid email.'
  }
  return nextErrors
}

function Field({ label, name, error, multiline = false, ...props }) {
  const controlClass =
    'focus-ring mt-2 w-full border border-line bg-black/24 px-4 py-3 text-sm font-semibold text-white outline-none transition placeholder:text-white/32 focus:border-electric'

  return (
    <label className="block">
      <span className="text-sm font-bold text-white/72">{label}</span>
      {multiline ? (
        <textarea
          name={name}
          rows={5}
          className={controlClass}
          style={{ borderRadius: 8 }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          {...props}
        />
      ) : (
        <input
          name={name}
          className={controlClass}
          style={{ borderRadius: 8 }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          {...props}
        />
      )}
      {error ? (
        <span id={`${name}-error`} className="mt-2 block text-xs font-semibold text-ember">
          {error}
        </span>
      ) : null}
    </label>
  )
}

function ContactLink({ href, label, icon: Icon }) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noreferrer' : undefined}
      className="focus-ring inline-flex min-w-0 items-center gap-3 border border-line bg-white/[0.055] px-4 py-3 text-sm font-bold text-white/72 transition hover:border-electric/45 hover:text-electric"
      style={{ borderRadius: 8 }}
    >
      <Icon size={18} className="shrink-0" />
      <span className="truncate">{label}</span>
    </a>
  )
}
