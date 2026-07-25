'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'

const LANGUAGES = [
  { value: 'en-US', label: '🇺🇸 English' },
  { value: 'hi-IN', label: '🇮🇳 Hindi' },
  { value: 'es-ES', label: '🇪🇸 Spanish' },
  { value: 'fr-FR', label: '🇫🇷 French' },
  { value: 'de-DE', label: '🇩🇪 German' },
  { value: 'ja-JP', label: '🇯🇵 Japanese' },
  { value: 'zh-CN', label: '🇨🇳 Chinese' },
  { value: 'ko-KR', label: '🇰🇷 Korean' },
  { value: 'ar-SA', label: '🇸🇦 Arabic' },
  { value: 'pt-BR', label: '🇧🇷 Portuguese' },
]

function generateMeetingId() {
  const c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const n = '0123456789'
  let id = 'VRB-'
  for (let i = 0; i < 3; i++) id += c[Math.floor(Math.random() * 26)]
  id += '-'
  for (let i = 0; i < 4; i++) id += n[Math.floor(Math.random() * 10)]
  return id
}

function generatePassword() {
  const chars = 'abcdefghijkmnpqrstuvwxyz23456789'
  let pass = ''
  for (let i = 0; i < 6; i++) pass += chars[Math.floor(Math.random() * chars.length)]
  return pass
}

export default function DashboardClient({ userName, userInitials }: { userName: string; userInitials: string }) {
  const router = useRouter()
  const [sourceLang, setSourceLang] = useState('en-US')
  const [targetLang, setTargetLang] = useState('hi-IN')
  const [joinId, setJoinId] = useState('')
  const [joinPass, setJoinPass] = useState('')
  const [joinError, setJoinError] = useState('')
  const [createdMeeting, setCreatedMeeting] = useState<{ id: string; pass: string } | null>(null)

  function handleCreate() {
    const id = generateMeetingId()
    const pass = generatePassword()
    const meetings = JSON.parse(localStorage.getItem('vb_meetings') || '[]')
    meetings.push({ id, pass, sourceLang, targetLang, createdAt: Date.now(), host: userName })
    localStorage.setItem('vb_meetings', JSON.stringify(meetings))
    setCreatedMeeting({ id, pass })
  }

  function handleJoinCreated() {
    if (!createdMeeting) return
    router.push(`/meeting?id=${createdMeeting.id}&src=${sourceLang}&tgt=${targetLang}&host=true`)
  }

  function handleJoin() {
    setJoinError('')
    if (!joinId.trim()) { setJoinError('Enter a Meeting ID'); return }
    const meetings = JSON.parse(localStorage.getItem('vb_meetings') || '[]')
    const found = meetings.find((m: any) => m.id.toUpperCase() === joinId.toUpperCase().trim())
    if (!found) {
      router.push(`/meeting?id=${joinId.trim()}&src=${sourceLang}&tgt=${targetLang}&host=false`)
      return
    }
    if (found.pass && joinPass !== found.pass) { setJoinError('Incorrect password'); return }
    router.push(`/meeting?id=${found.id}&src=${found.sourceLang || sourceLang}&tgt=${found.targetLang || targetLang}&host=false`)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
      <div className="orb orb-1" /><div className="orb orb-2" /><div className="orb orb-3" />

      {/* ===== HEADER ===== */}
      <header style={{
        width: '100%', maxWidth: '1000px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '24px 24px 16px', position: 'relative', zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: '26px' }}>graphic_eq</span>
          <span className="gradient-text" style={{ fontSize: '18px', fontWeight: 700 }}>VoiceBridge</span>
        </div>
        <UserButton afterSignOutUrl="/" />
      </header>

      {/* ===== MAIN ===== */}
      <main style={{
        width: '100%', maxWidth: '1000px',
        padding: '0 24px 40px', position: 'relative', zIndex: 10,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '32px',
      }}>
        {/* Welcome */}
        <div style={{ textAlign: 'center', marginTop: '8px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px' }}>
            Welcome back, <span style={{ color: 'var(--primary)' }}>{userName}</span>!
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--on-surface-dim)' }}>Start a new meeting or join an existing one</p>
        </div>

        {/* Cards grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '24px',
          width: '100%',
        }} className="dash-grid">
          {/* ===== CREATE MEETING ===== */}
          <div className="glass" style={{
            borderRadius: '24px', padding: '32px',
            display: 'flex', flexDirection: 'column', gap: '20px',
            transition: 'all 0.3s',
          }}>
            {/* Icon */}
            <div style={{
              width: '56px', height: '56px', borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(168,232,255,0.08))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: '28px' }}>video_call</span>
            </div>

            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>Create Meeting</h3>
              <p style={{ fontSize: '14px', color: 'var(--on-surface-dim)', lineHeight: 1.5 }}>Start a new meeting with AI translation and invite others</p>
            </div>

            {/* Language selectors */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                background: 'var(--surface-lowest)', border: '1px solid rgba(60,73,78,0.18)',
                borderRadius: '14px', padding: '4px 16px',
              }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--outline)', fontSize: '20px' }}>language</span>
                <select value={sourceLang} onChange={e => setSourceLang(e.target.value)}
                  style={{
                    flex: 1, padding: '12px 0', background: 'transparent', border: 'none',
                    color: 'var(--on-surface)', fontSize: '14px', outline: 'none', cursor: 'pointer',
                  }}>
                  {LANGUAGES.map(l => <option key={l.value} value={l.value} style={{ background: '#1c213e' }}>{l.label}</option>)}
                </select>
              </div>

              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                background: 'var(--surface-lowest)', border: '1px solid rgba(60,73,78,0.18)',
                borderRadius: '14px', padding: '4px 16px',
              }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--outline)', fontSize: '20px' }}>translate</span>
                <select value={targetLang} onChange={e => setTargetLang(e.target.value)}
                  style={{
                    flex: 1, padding: '12px 0', background: 'transparent', border: 'none',
                    color: 'var(--on-surface)', fontSize: '14px', outline: 'none', cursor: 'pointer',
                  }}>
                  {LANGUAGES.map(l => <option key={l.value} value={l.value} style={{ background: '#1c213e' }}>{l.label}</option>)}
                </select>
              </div>
            </div>

            {!createdMeeting ? (
              <button onClick={handleCreate}
                className="glow-btn"
                style={{
                  width: '100%', padding: '14px', borderRadius: '14px',
                  fontSize: '15px', fontWeight: 600,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  marginTop: '4px',
                }}>
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add</span>
                Create Meeting
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{
                  background: 'var(--success-bg)', border: '1px solid rgba(93,202,165,0.3)',
                  borderRadius: '16px', padding: '20px',
                }}>
                  <p style={{ fontSize: '13px', color: 'var(--success)', fontWeight: 600, marginBottom: '12px' }}>✅ Meeting Created!</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px' }}>
                    <span style={{ color: 'var(--on-surface-dim)' }}>Meeting ID</span>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{createdMeeting.id}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                    <span style={{ color: 'var(--on-surface-dim)' }}>Password</span>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{createdMeeting.pass}</span>
                  </div>
                </div>
                <button onClick={handleJoinCreated}
                  className="glow-btn"
                  style={{
                    width: '100%', padding: '14px', borderRadius: '14px',
                    fontSize: '15px', fontWeight: 600,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>videocam</span>
                  Join Now
                </button>
              </div>
            )}
          </div>

          {/* ===== JOIN MEETING ===== */}
          <div className="glass" style={{
            borderRadius: '24px', padding: '32px',
            display: 'flex', flexDirection: 'column', gap: '20px',
            transition: 'all 0.3s',
          }}>
            {/* Icon */}
            <div style={{
              width: '56px', height: '56px', borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(210,187,255,0.15), rgba(100,1,209,0.1))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-symbols-outlined" style={{ color: 'var(--secondary)', fontSize: '28px' }}>group_add</span>
            </div>

            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>Join Meeting</h3>
              <p style={{ fontSize: '14px', color: 'var(--on-surface-dim)', lineHeight: 1.5 }}>Enter a meeting ID and password to join an existing room</p>
            </div>

            {/* Input fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                background: 'var(--surface-lowest)', border: '1px solid rgba(60,73,78,0.18)',
                borderRadius: '14px', padding: '4px 16px',
              }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--outline)', fontSize: '20px' }}>tag</span>
                <input type="text" placeholder="Meeting ID (e.g. VRB-ABC-1234)"
                  value={joinId} onChange={e => setJoinId(e.target.value)}
                  style={{
                    flex: 1, padding: '12px 0', background: 'transparent', border: 'none',
                    color: 'var(--on-surface)', fontSize: '14px', outline: 'none',
                  }} />
              </div>

              <div style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                background: 'var(--surface-lowest)', border: '1px solid rgba(60,73,78,0.18)',
                borderRadius: '14px', padding: '4px 16px',
              }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--outline)', fontSize: '20px' }}>key</span>
                <input type="password" placeholder="Meeting password"
                  value={joinPass} onChange={e => setJoinPass(e.target.value)}
                  style={{
                    flex: 1, padding: '12px 0', background: 'transparent', border: 'none',
                    color: 'var(--on-surface)', fontSize: '14px', outline: 'none',
                  }} />
              </div>
            </div>

            <button onClick={handleJoin}
              style={{
                width: '100%', padding: '14px', borderRadius: '14px',
                fontSize: '15px', fontWeight: 600,
                background: 'linear-gradient(135deg, var(--secondary), var(--secondary-dark))',
                color: '#fff', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                boxShadow: '0 0 20px rgba(100,1,209,0.2)',
                transition: 'all 0.3s', marginTop: '4px',
              }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>login</span>
              Join Meeting
            </button>
            {joinError && <p style={{ fontSize: '13px', color: 'var(--error)', textAlign: 'center' }}>{joinError}</p>}
          </div>
        </div>
      </main>
    </div>
  )
}
