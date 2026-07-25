'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

// ===== Translation Engine =====
async function translateText(text: string, src: string, tgt: string): Promise<string> {
  if (!text.trim()) return ''
  const srcCode = src.split('-')[0]
  const tgtCode = tgt.split('-')[0]
  if (srcCode === tgtCode) return text
  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${srcCode}|${tgtCode}`)
    const data = await res.json()
    return data.responseData?.translatedText || text
  } catch { return `[Translation unavailable]` }
}

const LANG_NAMES: Record<string, string> = {
  'en-US': 'English', 'hi-IN': 'Hindi', 'es-ES': 'Spanish', 'fr-FR': 'French',
  'de-DE': 'German', 'ja-JP': 'Japanese', 'zh-CN': 'Chinese', 'ko-KR': 'Korean',
  'ar-SA': 'Arabic', 'pt-BR': 'Portuguese'
}

const LANGUAGES = [
  { value: 'en-US', label: '🇺🇸 English' }, { value: 'hi-IN', label: '🇮🇳 Hindi' },
  { value: 'es-ES', label: '🇪🇸 Spanish' }, { value: 'fr-FR', label: '🇫🇷 French' },
  { value: 'de-DE', label: '🇩🇪 German' }, { value: 'ja-JP', label: '🇯🇵 Japanese' },
]

interface TranscriptMsg {
  id: number; original: string; translated: string; time: string; srcLang: string
}

function MeetingRoomInner({ userName, userInitials }: { userName: string; userInitials: string }) {
  const router = useRouter()
  const params = useSearchParams()
  const meetingId = params.get('id') || 'VRB-000'
  const isHost = params.get('host') === 'true'

  // State
  const [sourceLang, setSourceLang] = useState(params.get('src') || 'en-US')
  const [targetLang, setTargetLang] = useState(params.get('tgt') || 'hi-IN')
  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(false)
  const [speakerMuted, setSpeakerMuted] = useState(false)
  const [subsOn, setSubsOn] = useState(false)
  const [translationOn, setTranslationOn] = useState(true)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [transcript, setTranscript] = useState<TranscriptMsg[]>([])
  const [interimText, setInterimText] = useState('')
  const [subtitleOrig, setSubtitleOrig] = useState('')
  const [subtitleTrans, setSubtitleTrans] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [latency, setLatency] = useState('~300ms')
  const [duration, setDuration] = useState('00:00:00')
  const [clock, setClock] = useState('')

  // Refs
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recognitionRef = useRef<any>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef(Date.now())
  const msgIdRef = useRef(0)
  const transcriptEndRef = useRef<HTMLDivElement>(null)

  // Clock
  useEffect(() => {
    const update = () => setClock(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }))
    update()
    const i = setInterval(update, 10000)
    return () => clearInterval(i)
  }, [])

  // Duration timer
  useEffect(() => {
    startTimeRef.current = Date.now()
    timerRef.current = setInterval(() => {
      const e = Date.now() - startTimeRef.current
      const h = Math.floor(e / 3600000).toString().padStart(2, '0')
      const m = Math.floor((e % 3600000) / 60000).toString().padStart(2, '0')
      const s = Math.floor((e % 60000) / 1000).toString().padStart(2, '0')
      setDuration(`${h}:${m}:${s}`)
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  // Speech synthesis
  useEffect(() => { synthRef.current = window.speechSynthesis }, [])

  // Speech recognition
  const startRecognition = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return
    const rec = new SR()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = sourceLang
    recognitionRef.current = rec

    rec.onstart = () => setIsListening(true)
    rec.onend = () => {
      setIsListening(false)
      if (micOn) try { rec.start() } catch {}
    }

    rec.onresult = async (e: any) => {
      let interim = ''
      let final = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript
        else interim += e.results[i][0].transcript
      }
      if (interim) setInterimText(interim)
      if (final && final.trim()) {
        setInterimText('')
        if (translationOn) {
          const t0 = Date.now()
          const translated = await translateText(final.trim(), sourceLang, targetLang)
          setLatency(`~${Date.now() - t0}ms`)

          const msg: TranscriptMsg = {
            id: ++msgIdRef.current,
            original: final.trim(),
            translated,
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            srcLang: sourceLang
          }
          setTranscript(prev => [...prev, msg])
          setSubtitleOrig(final.trim())
          setSubtitleTrans(translated)

          // AI Voice - speak translation
          if (autoSpeak && !speakerMuted && synthRef.current) {
            const utt = new SpeechSynthesisUtterance(translated)
            utt.lang = targetLang
            utt.rate = 1
            synthRef.current.speak(utt)
          }
        }
      }
    }

    rec.onerror = () => {}
    try { rec.start() } catch {}
  }, [sourceLang, targetLang, micOn, translationOn, autoSpeak, speakerMuted])

  useEffect(() => {
    if (micOn) startRecognition()
    return () => { if (recognitionRef.current) try { recognitionRef.current.stop() } catch {} }
  }, [micOn, startRecognition])

  // Auto scroll transcript
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript])

  // Camera toggle
  const toggleCamera = async () => {
    if (cameraOn) {
      streamRef.current?.getVideoTracks().forEach(t => t.stop())
      if (videoRef.current) videoRef.current.srcObject = null
      setCameraOn(false)
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
        setCameraOn(true)
      } catch { alert('Camera access denied') }
    }
  }

  const toggleMic = () => {
    if (micOn) {
      if (recognitionRef.current) try { recognitionRef.current.stop() } catch {}
      setMicOn(false)
    } else {
      setMicOn(true)
    }
  }

  const toggleSpeaker = () => {
    if (!speakerMuted) synthRef.current?.cancel()
    setSpeakerMuted(!speakerMuted)
  }

  const endSession = () => {
    if (recognitionRef.current) try { recognitionRef.current.stop() } catch {}
    streamRef.current?.getTracks().forEach(t => t.stop())
    synthRef.current?.cancel()
    if (timerRef.current) clearInterval(timerRef.current)
    router.push('/dashboard')
  }

  return (
    <div className="h-screen flex flex-col bg-[var(--bg)]">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-5 py-2.5 bg-[rgba(28,31,38,0.85)] backdrop-blur-xl border-b border-[rgba(60,73,78,0.15)] z-10 shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-[var(--primary)] text-xl">graphic_eq</span>
          <span className="text-base font-semibold">Voice<span className="text-[var(--primary-light)]">Bridge</span></span>
          <span className="text-[10px] text-[var(--on-surface-dim)] bg-[var(--surface-high)] px-2.5 py-0.5 rounded-full border border-[rgba(60,73,78,0.2)] font-mono">{meetingId}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[var(--success-bg)] border border-[rgba(15,110,86,0.5)] rounded-full px-3 py-1 text-[11px] text-[var(--success)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)]" style={{ animation: 'pulse 1.5s infinite' }} />
            {translationOn ? 'AI Translation Live' : 'Meeting Active'}
          </div>
          <span className="text-xs text-[var(--on-surface-dim)]">{clock}</span>
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`w-10 h-10 rounded-xl border cursor-pointer flex items-center justify-center transition-all ${sidebarOpen ? 'bg-[rgba(0,212,255,0.1)] border-[rgba(0,212,255,0.3)] text-[var(--primary)]' : 'bg-[var(--surface-high)] border-[rgba(60,73,78,0.2)] text-[var(--on-surface)]'} hover:text-[var(--primary)]`}>
            <span className="material-symbols-outlined">menu</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Video Area */}
        <div className="flex-1 flex flex-col p-4 gap-3 overflow-hidden relative">
          {/* Video Tile */}
          <div className="flex-1 relative rounded-2xl bg-[var(--surface-lowest)] overflow-hidden flex items-center justify-center">
            <video ref={videoRef} autoPlay muted playsInline className={`w-full h-full object-cover ${cameraOn ? '' : 'hidden'}`} />
            {!cameraOn && (
              <div className="flex flex-col items-center gap-3">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[rgba(0,212,255,0.15)] to-[rgba(100,1,209,0.15)] border-2 border-[rgba(168,232,255,0.15)] flex items-center justify-center text-4xl font-bold text-[var(--primary)]">
                  {userInitials}
                </div>
                <span className="text-sm text-[var(--on-surface-dim)]">{userName}</span>
              </div>
            )}
            {/* Name label */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1 bg-[rgba(8,12,37,0.75)] backdrop-blur-sm rounded-lg text-[11px]">
              <span className="material-symbols-outlined text-sm">person</span>
              {userName} {isHost ? '(Host)' : ''}
            </div>
            {/* Mic indicator */}
            <div className="absolute top-3 right-3">
              <span className={`material-symbols-outlined text-base p-1 rounded-lg bg-[rgba(8,12,37,0.6)] ${micOn ? 'text-[var(--success)]' : 'text-[var(--error)]'}`}>
                {micOn ? 'mic' : 'mic_off'}
              </span>
            </div>
            {/* AI Voice Badge */}
            {translationOn && (
              <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 bg-[rgba(100,1,209,0.25)] border border-[rgba(210,187,255,0.3)] rounded-lg text-[10px] font-semibold text-[var(--secondary)]" style={{ animation: 'pulse 2s infinite' }}>
                <span className="material-symbols-outlined text-sm">smart_toy</span>
                AI Voice Active
              </div>
            )}
            {/* Interim text overlay */}
            {interimText && (
              <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-[rgba(8,12,37,0.8)] backdrop-blur-xl px-4 py-2 rounded-xl text-sm text-[var(--on-surface-dim)] max-w-lg text-center">
                &quot;{interimText}&quot;
              </div>
            )}
          </div>

          {/* Subtitle Overlay */}
          {subsOn && (subtitleOrig || subtitleTrans) && (
            <div className="absolute bottom-20 left-4 right-4 bg-[rgba(8,12,37,0.85)] backdrop-blur-2xl rounded-2xl p-4 border border-[rgba(60,73,78,0.15)] z-5">
              <p className="text-xs text-[var(--on-surface-dim)] mb-1">{subtitleOrig}</p>
              <p className="text-base font-medium" style={{ textShadow: '0 0 20px rgba(168,232,255,0.2)' }}>{subtitleTrans}</p>
            </div>
          )}
        </div>

        {/* Sidebar Overlay */}
        {sidebarOpen && <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[19] cursor-pointer" onClick={() => setSidebarOpen(false)} />}

        {/* Sidebar */}
        <div className={`fixed top-0 right-0 w-[340px] h-screen flex flex-col bg-[rgba(22,26,51,0.95)] backdrop-blur-2xl border-l border-[rgba(60,73,78,0.15)] z-20 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}
          style={{ boxShadow: '-8px 0 32px rgba(0,0,0,0.4)' }}>

          {/* Close row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 20px 12px' }}>
            <span style={{ fontSize: '16px', fontWeight: 700 }}>Panel</span>
            <button onClick={() => setSidebarOpen(false)} className="w-9 h-9 rounded-xl border border-[rgba(60,73,78,0.2)] text-[var(--on-surface-dim)] flex items-center justify-center cursor-pointer hover:bg-[var(--error-bg)] hover:text-[var(--error)] transition-all bg-transparent">
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          {/* Tabs */}
          <SidebarTabs transcript={transcript} translationOn={translationOn} setTranslationOn={setTranslationOn}
            sourceLang={sourceLang} setSourceLang={setSourceLang} targetLang={targetLang} setTargetLang={setTargetLang}
            subsOn={subsOn} setSubsOn={setSubsOn} autoSpeak={autoSpeak} setAutoSpeak={setAutoSpeak}
            meetingId={meetingId} userName={userName} userInitials={userInitials} latency={latency} duration={duration}
            transcriptEndRef={transcriptEndRef} />
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="flex items-center justify-center gap-3 px-5 py-3 bg-[rgba(28,31,38,0.85)] backdrop-blur-xl border-t border-[rgba(60,73,78,0.15)] z-10 shrink-0">
        <CtrlBtn icon={micOn ? 'mic' : 'mic_off'} label="Mic" active={micOn} danger={!micOn} onClick={toggleMic} />
        <CtrlBtn icon={cameraOn ? 'videocam' : 'videocam_off'} label="Camera" active={cameraOn} danger={!cameraOn} onClick={toggleCamera} />
        <CtrlBtn icon={speakerMuted ? 'volume_off' : 'volume_up'} label="Speaker" active={!speakerMuted} danger={speakerMuted} onClick={toggleSpeaker} />
        <CtrlBtn icon="subtitles" label="Subs" active={subsOn} onClick={() => setSubsOn(!subsOn)} />
        <button onClick={endSession}
          className="w-14 h-14 rounded-full bg-[var(--error)] text-white flex flex-col items-center justify-center gap-0.5 cursor-pointer hover:scale-105 transition-all border-none">
          <span className="material-symbols-outlined text-xl">call_end</span>
          <span className="text-[8px]" style={{ color: '#ffaaaa' }}>End</span>
        </button>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-center gap-5 px-4 py-1.5 bg-[rgba(28,31,38,0.6)] border-t border-[rgba(60,73,78,0.08)] shrink-0">
        <div className="flex items-center gap-1.5 text-[10px] text-[var(--on-surface-dim)]">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: isListening ? 'var(--success)' : 'var(--outline)' }} />
          {isListening ? 'STT Active' : 'STT Ready'}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-[var(--on-surface-dim)]">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: translationOn ? '#4fa3e8' : 'var(--outline)' }} />
          {translationOn ? 'Translation On' : 'Translation Off'}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-[var(--on-surface-dim)]">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: translationOn ? '#c084fc' : 'var(--outline)' }} />
          {translationOn ? 'AI Voice' : 'Your Voice'}
        </div>
        <div className="text-[10px] text-[var(--on-surface-dim)]">{duration}</div>
      </div>
    </div>
  )
}

// ===== Control Button =====
function CtrlBtn({ icon, label, active, danger, onClick }: { icon: string; label: string; active?: boolean; danger?: boolean; onClick: () => void }) {
  let cls = 'w-[52px] h-[52px] rounded-full border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all '
  if (danger) cls += 'bg-[var(--error-bg)] border-[rgba(226,75,74,0.4)] text-[var(--error)] '
  else if (active) cls += 'bg-[rgba(15,110,86,0.25)] border-[rgba(93,202,165,0.4)] text-[var(--success)] '
  else cls += 'bg-[var(--surface-high)] border-[rgba(60,73,78,0.2)] text-[var(--on-surface)] hover:text-[var(--primary)] '
  return (
    <button className={cls} onClick={onClick}>
      <span className="material-symbols-outlined text-[22px]">{icon}</span>
      <span className="text-[8px]">{label}</span>
    </button>
  )
}

// ===== Sidebar Tabs =====
function SidebarTabs({ transcript, translationOn, setTranslationOn, sourceLang, setSourceLang, targetLang, setTargetLang, subsOn, setSubsOn, autoSpeak, setAutoSpeak, meetingId, userName, userInitials, latency, duration, transcriptEndRef }: any) {
  const [activeTab, setActiveTab] = useState<'translate' | 'people' | 'settings'>('translate')
  const tabs = ['translate', 'people', 'settings'] as const

  return (
    <>
      <div style={{ display: 'flex', borderBottom: '1px solid rgba(60,73,78,0.15)' }} className="shrink-0">
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            style={{
              flex: 1, padding: '14px 0', fontSize: '13px', textAlign: 'center',
              cursor: 'pointer', transition: 'all 0.2s', background: 'transparent',
              border: 'none', borderBottom: activeTab === t ? '2px solid var(--primary-light)' : '2px solid transparent',
              color: activeTab === t ? 'var(--primary)' : 'var(--on-surface-dim)',
              fontWeight: activeTab === t ? 600 : 400,
            }}>
            {t === 'translate' ? 'Translation' : t === 'people' ? 'People' : 'Settings'}
          </button>
        ))}
      </div>

      {activeTab === 'translate' && (
        <div className="flex flex-col flex-1 overflow-hidden">
          <div style={{ padding: '20px', borderBottom: '1px solid rgba(60,73,78,0.12)' }} className="shrink-0">
            {/* Master toggle */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 16px', marginBottom: '20px',
              background: 'var(--surface-lowest)', borderRadius: '14px',
              border: '1px solid rgba(60,73,78,0.12)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 600 }}>
                <span className="material-symbols-outlined text-[var(--primary)]" style={{ fontSize: '22px' }}>translate</span>
                AI Translation
              </div>
              <TogglePill on={translationOn} onClick={() => setTranslationOn(!translationOn)} label={translationOn ? 'ON' : 'OFF'} />
            </div>

            {/* Language selectors */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', color: 'var(--on-surface-dim)' }}>My language</span>
                <LangSelect value={sourceLang} onChange={setSourceLang} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', color: 'var(--on-surface-dim)' }}>Translate to</span>
                <LangSelect value={targetLang} onChange={setTargetLang} />
              </div>
            </div>

            {/* Toggles */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <TogglePill on={subsOn} onClick={() => setSubsOn(!subsOn)} label="Live Sub" />
              <TogglePill on={autoSpeak} onClick={() => setAutoSpeak(!autoSpeak)} label="Auto Speak" />
            </div>
          </div>
          {/* Transcript */}
          <div className="flex-1 overflow-y-auto flex flex-col" style={{ padding: '16px 20px', gap: '16px' }}>
            {transcript.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 opacity-40 text-center">
                <span className="material-symbols-outlined text-4xl text-[var(--primary)]">forum</span>
                <p style={{ fontSize: '14px' }}>Translations appear here</p>
                <p style={{ fontSize: '12px', color: 'var(--on-surface-dim)' }}>Start speaking</p>
              </div>
            ) : (
              transcript.map((m: TranscriptMsg) => (
                <div key={m.id} className="flex flex-col" style={{ gap: '6px', animation: 'msgIn 0.4s' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[rgba(0,212,255,0.1)] flex items-center justify-center text-[10px] font-bold text-[var(--primary)]">{userInitials}</div>
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>{userName}</span>
                    <span style={{ fontSize: '11px', color: 'var(--outline)', marginLeft: 'auto' }}>{m.time}</span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--on-surface-dim)', paddingLeft: '36px' }}>&quot;{m.original}&quot;</p>
                  <div style={{ marginLeft: '36px', padding: '10px 14px', background: 'rgba(0,212,255,0.05)', borderLeft: '2px solid var(--primary-light)', borderRadius: '0 10px 10px 0' }}>
                    <p style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--primary-light)', marginBottom: '4px' }}>{LANG_NAMES[targetLang]} Translation</p>
                    <p style={{ fontSize: '13px', fontWeight: 500 }}>&quot;{m.translated}&quot;</p>
                  </div>
                </div>
              ))
            )}
            <div ref={transcriptEndRef} />
          </div>
        </div>
      )}

      {activeTab === 'people' && (
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: 'var(--on-surface-dim)' }}>
            <span>In this meeting</span>
            <span style={{ background: 'var(--surface-high)', padding: '2px 10px', borderRadius: '999px', fontSize: '11px' }}>1</span>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '14px',
            padding: '14px 16px', borderRadius: '16px', background: 'var(--surface-lowest)'
          }}>
            <div className="w-10 h-10 rounded-full bg-[rgba(0,212,255,0.1)] flex items-center justify-center text-[12px] font-bold text-[var(--primary)]">{userInitials}</div>
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '3px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600 }}>{userName} (Host)</span>
              <span style={{ fontSize: '11px', color: 'var(--on-surface-dim)' }}>{LANG_NAMES[sourceLang]} → {LANG_NAMES[targetLang]}</span>
            </div>
            <span style={{ fontSize: '11px', background: 'var(--success-bg)', color: 'var(--success)', padding: '3px 12px', borderRadius: '999px' }}>Active</span>
          </div>
          {/* Meeting Info */}
          <div style={{ marginTop: '8px' }}>
            <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--on-surface-dim)', opacity: 0.6, marginBottom: '10px' }}>Meeting Info</p>
            <div style={{ background: 'var(--surface-low)', borderRadius: '16px', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', fontSize: '13px' }}>
                <span>Meeting ID</span>
                <span style={{ color: 'var(--primary-light)', fontFamily: 'monospace', fontWeight: 600 }}>{meetingId}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', fontSize: '13px', borderTop: '1px solid rgba(60,73,78,0.1)' }}>
                <span>Share Link</span>
                <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/meeting?id=${meetingId}`); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 14px',
                    background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)',
                    borderRadius: '10px', color: 'var(--primary)', fontSize: '12px',
                    fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
                  }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>content_copy</span>Copy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }} className="overflow-y-auto">
          <SettingsSection title="Translation">
            <SettingRow label="Engine" value="MyMemory API" accent />
            <SettingRow label="Latency" value={latency} accent />
            <SettingRow label="AI Voice Mode" value={translationOn ? 'Active' : 'Off'} accent />
          </SettingsSection>
          <SettingsSection title="Voice Output">
            <SettingRow label="TTS Engine" value="Browser Speech" />
          </SettingsSection>
          <SettingsSection title="Session">
            <SettingRow label="Duration" value={duration} />
            <SettingRow label="Recognition" value="Active" accent />
          </SettingsSection>
        </div>
      )}
    </>
  )
}

function TogglePill({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '8px 14px', borderRadius: '12px',
        fontSize: '12px', fontWeight: 500, cursor: 'pointer',
        transition: 'all 0.2s',
        border: on ? '1px solid rgba(15,110,86,0.5)' : '1px solid rgba(60,73,78,0.2)',
        background: on ? 'var(--success-bg)' : 'var(--surface-high)',
        color: on ? 'var(--success)' : 'var(--on-surface-dim)',
      }}>
      <div style={{
        width: '30px', height: '16px', borderRadius: '999px', position: 'relative',
        transition: 'all 0.2s',
        background: on ? 'rgba(15,110,86,0.8)' : 'var(--outline)',
      }}>
        <div style={{
          width: '12px', height: '12px', background: '#fff', borderRadius: '50%',
          position: 'absolute', top: '2px', transition: 'all 0.2s',
          left: on ? '16px' : '2px',
        }} />
      </div>
      {label}
    </button>
  )
}

function LangSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="bg-[var(--surface-high)] border border-[rgba(60,73,78,0.2)] text-[var(--on-surface)] text-xs py-1 px-2.5 rounded-lg cursor-pointer outline-none">
      {LANGUAGES.map(l => <option key={l.value} value={l.value} className="bg-[var(--surface-high)]">{l.label}</option>)}
    </select>
  )
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--on-surface-dim)', opacity: 0.6, marginBottom: '10px' }}>{title}</p>
      <div style={{ background: 'var(--surface-low)', borderRadius: '16px', overflow: 'hidden' }}>{children}</div>
    </div>
  )
}

function SettingRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 18px', fontSize: '13px',
      borderTop: '1px solid rgba(60,73,78,0.1)',
    }}>
      <span>{label}</span>
      <span style={{ color: accent ? 'var(--primary-light)' : 'var(--on-surface-dim)' }}>{value}</span>
    </div>
  )
}

// Main export with Suspense for useSearchParams
export default function MeetingRoom({ userName, userInitials }: { userName: string; userInitials: string }) {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--on-surface)]">Loading meeting...</div>}>
      <MeetingRoomInner userName={userName} userInitials={userInitials} />
    </Suspense>
  )
}
