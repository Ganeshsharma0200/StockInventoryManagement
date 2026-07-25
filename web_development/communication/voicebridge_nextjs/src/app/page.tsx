import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function HomePage() {
  const { userId } = await auth()
  if (userId) redirect('/dashboard')

  return (
    <div className="landing-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Header */}
      <header className="landing-nav">
        <div className="landing-logo">
          <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: '28px' }}>graphic_eq</span>
          <span className="gradient-text" style={{ fontSize: '20px', fontWeight: 700 }}>VoiceBridge</span>
        </div>
        <div className="landing-auth-btns">
          <Link href="/sign-in" className="btn-outline-white">
            <span className="material-symbols-outlined btn-icon">login</span>
            <span className="btn-label">Sign In</span>
          </Link>
          <Link href="/sign-up" className="btn-glow-nav">
            <span className="material-symbols-outlined btn-icon">person_add</span>
            <span className="btn-label">Sign Up</span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="landing-hero">
        <h1 className="landing-title">
          Break Every<br />
          <span className="gradient-text">Language Barrier</span>
        </h1>
        <p className="landing-desc">
          Real-time AI voice translation for meetings. Your voice stays private — only AI-translated voice reaches others.
        </p>

        <div className="landing-cta-row">
          <Link href="/sign-up" className="btn-glow-cta">
            <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>rocket_launch</span>
            Get Started Free
          </Link>
          <Link href="/sign-in" className="btn-outline-cta">
            <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>play_circle</span>
            Join a Meeting
          </Link>
        </div>

        <div className="landing-features">
          {[
            { icon: 'videocam', label: 'Video Calls', desc: 'HD camera support' },
            { icon: 'translate', label: 'AI Translation', desc: '10+ languages' },
            { icon: 'smart_toy', label: 'AI Voice Only', desc: 'Private raw voice' },
            { icon: 'subtitles', label: 'Live Subtitles', desc: 'Real-time captions' },
          ].map((f) => (
            <div key={f.label} className="feature-card glass">
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: '28px' }}>{f.icon}</span>
              <span className="feature-label">{f.label}</span>
              <span className="feature-desc">{f.desc}</span>
            </div>
          ))}
        </div>
      </main>

      <footer className="landing-footer">
        Works best in Chrome & Edge • Powered by Clerk Auth • WebRTC
      </footer>
    </div>
  )
}
