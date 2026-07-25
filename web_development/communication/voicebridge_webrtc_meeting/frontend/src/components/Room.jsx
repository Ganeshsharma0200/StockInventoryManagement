import { useEffect, useMemo, useRef, useState } from "react";
import {
  Captions,
  Copy,
  KeyRound,
  Languages,
  MessageSquare,
  Mic,
  MicOff,
  MoreVertical,
  PhoneOff,
  ShieldCheck,
  UsersRound,
  Video,
  VideoOff,
  Waves,
  X,
} from "lucide-react";
import { AI_BASE, API_BASE } from "../api.js";
import { useWebRTC } from "../hooks/useWebRTC.js";
import { ChatPanel } from "./ChatPanel.jsx";
import { VideoGrid } from "./VideoGrid.jsx";

export function Room({ roomId, roomPassword = "", profile, user, onLeave }) {
  const [panel, setPanel] = useState("chat");
  const [moreOpen, setMoreOpen] = useState(false);
  const [voiceText, setVoiceText] = useState("Hello, this is my translated meeting voice.");
  const [voiceStatus, setVoiceStatus] = useState("");
  const [voiceAudioUrl, setVoiceAudioUrl] = useState("");
  const [voiceMessages, setVoiceMessages] = useState([]);
  const voiceListRef = useRef(null);
  const meeting = useWebRTC(roomId, profile, roomPassword);

  const inviteUrl = useMemo(() => {
    const base = `${window.location.origin}/room/${encodeURIComponent(roomId)}`;
    return roomPassword ? `${base}?pwd=${roomPassword}` : base;
  }, [roomId, roomPassword]);

  async function copy(value) {
    await navigator.clipboard.writeText(value);
  }

  function leave() {
    meeting.leaveCall();
    onLeave();
  }

  useEffect(() => {
    if (!meeting.socket) return undefined;

    const onVoiceMessage = (message) => {
      setVoiceMessages((current) => [...current, message]);
      setPanel("voice");
    };

    meeting.socket.on("voice-message", onVoiceMessage);
    return () => meeting.socket.off("voice-message", onVoiceMessage);
  }, [meeting.socket]);

  useEffect(() => {
    voiceListRef.current?.scrollTo({ top: voiceListRef.current.scrollHeight, behavior: "smooth" });
  }, [voiceMessages]);

  async function generateClonedVoice() {
    if (!user?.voiceProfile?.sampleUrl || !voiceText.trim()) return;
    setVoiceStatus("Generating with XTTS-v2. First run can take time while the model downloads.");
    setVoiceAudioUrl("");

    try {
      const response = await fetch(`${AI_BASE}/api/voice-clone/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: voiceText.trim(),
          language: profile.listeningLanguage,
          speaker_url: `${API_BASE}${user.voiceProfile.sampleUrl}`,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.detail || "Voice generation failed.");
      }
      setVoiceAudioUrl(`${AI_BASE}${data.output_url}`);
      setVoiceStatus(`Generated with ${data.model} on ${data.device}.`);
      meeting.socket?.emit("voice-message", {
        roomId,
        text: voiceText.trim(),
        sender: profile.name,
        language: profile.listeningLanguage,
        audioUrl: `${AI_BASE}${data.output_url}`,
      });
    } catch (voiceError) {
      setVoiceStatus(`${voiceError.message} Start the AI server on port 8001 if it is offline.`);
    }
  }

  return (
    <main className="meeting-shell">
      <header className="meeting-header">
        <div>
          <p className="eyebrow">Room {roomId}</p>
          <h1>Voice Bridge Meet</h1>
        </div>
        <div className="meeting-header-actions">
          <div className="meeting-status">
            <UsersRound size={16} />
            {meeting.participants.length || 1}
          </div>
          <div className="meeting-status">
            <span className={`status-dot ${meeting.status === "Connected" ? "connected" : ""}`} />
            {meeting.status}
          </div>
          <div className="more-wrap">
            <button className="icon-soft" title="More options" onClick={() => setMoreOpen((open) => !open)}>
              <MoreVertical size={21} />
            </button>
            {moreOpen && (
              <div className="more-menu">
                <button onClick={() => copy(inviteUrl)}>
                  <Copy size={16} />
                  Copy URL
                </button>
                <button onClick={() => copy(roomId)}>
                  <KeyRound size={16} />
                  Copy ID
                </button>
                <button onClick={() => copy(roomPassword)}>
                  <ShieldCheck size={16} />
                  Copy password
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {meeting.error && (
        <div className="error-banner" role="alert">
          <span>{meeting.error}</span>
          <button title="Dismiss" onClick={() => window.location.reload()}>
            <X size={18} />
          </button>
        </div>
      )}

      <section className="meeting-layout with-tools">
        <VideoGrid
          localVideoRef={meeting.localVideoRef}
          remoteStreams={meeting.remoteStreams}
          participants={meeting.participants}
          localSocketId={meeting.socketId}
          localProfile={profile}
          mediaState={meeting.mediaState}
        />

        <aside className="meeting-tools">
          <div className="tool-rail">
            <button className={panel === "chat" ? "selected" : ""} onClick={() => setPanel("chat")} title="Chat">
              <MessageSquare size={20} />
            </button>
            <button className={panel === "participants" ? "selected" : ""} onClick={() => setPanel("participants")} title="Participants">
              <UsersRound size={20} />
            </button>
            <button className={panel === "captions" ? "selected" : ""} onClick={() => setPanel("captions")} title="Captions">
              <Captions size={20} />
            </button>
            <button className={panel === "voice" ? "selected" : ""} onClick={() => setPanel("voice")} title="Voice AI">
              <Waves size={20} />
              {voiceMessages.length > 0 && <span className="tool-badge">{voiceMessages.length}</span>}
            </button>
            <button className={panel === "info" ? "selected" : ""} onClick={() => setPanel("info")} title="Meeting info">
              <MoreVertical size={20} />
            </button>
          </div>

          <div className="tool-panel">
            {panel === "chat" && <ChatPanel socket={meeting.socket} roomId={roomId} profile={profile} compact />}

            {panel === "participants" && (
              <div className="side-section">
                <h2>Participants</h2>
                <div className="participant-list">
                  {meeting.participants.map((participant) => (
                    <div key={participant.id}>
                      <strong>{participant.name}</strong>
                      <span>
                        {participant.speakingLanguage === "hi" ? "Hindi" : "English"} speaker
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {panel === "captions" && (
              <div className="side-section">
                <h2>Captions</h2>
                <div className="feature-stack">
                  <span>Original captions: next phase</span>
                  <span>Translated captions: next phase</span>
                  <span>Hindi-English local AI path</span>
                </div>
              </div>
            )}

            {panel === "voice" && (
              <div className="side-section">
                <h2>Voice AI</h2>
                <div className="voice-status-card">
                  <Waves size={22} />
                  <div>
                    <strong>{user?.voiceProfile ? "Voice profile ready" : "Voice profile missing"}</strong>
                    <p>
                      {user?.voiceProfile
                        ? "Sample is stored for backend AI cleaning and XTTS reference cloning."
                        : "Record the onboarding story before using voice clone output."}
                    </p>
                  </div>
                </div>
                <label>
                  <span>Text to speak in cloned voice</span>
                  <textarea
                    value={voiceText}
                    onChange={(event) => setVoiceText(event.target.value)}
                    maxLength={700}
                    rows={5}
                  />
                </label>
                <button
                  className="secondary-action wide"
                  type="button"
                  onClick={generateClonedVoice}
                  disabled={!user?.voiceProfile?.sampleUrl || !voiceText.trim()}
                >
                  <Languages size={18} />
                  Generate cloned translation
                </button>
                {voiceStatus && <p className="voice-status-text">{voiceStatus}</p>}
                {voiceAudioUrl && (
                  <audio className="audio-preview" controls src={voiceAudioUrl}>
                    <track kind="captions" />
                  </audio>
                )}
                <div className="voice-message-list" ref={voiceListRef}>
                  {voiceMessages.length === 0 && <p className="empty-message">No cloned voice messages yet</p>}
                  {voiceMessages.map((message) => (
                    <article
                      className={`voice-message ${message.sender === profile.name ? "own-voice-message" : ""}`}
                      key={message.id}
                    >
                      <div>
                        <strong>{message.sender}</strong>
                        <span>{message.language}</span>
                      </div>
                      <p>{message.text}</p>
                      <audio controls src={message.audioUrl}>
                        <track kind="captions" />
                      </audio>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {panel === "info" && (
              <div className="side-section">
                <h2>Meeting info</h2>
                <div className="info-list">
                  <div>
                    <span>URL</span>
                    <button onClick={() => copy(inviteUrl)}>{inviteUrl}</button>
                  </div>
                  <div>
                    <span>ID</span>
                    <button onClick={() => copy(roomId)}>{roomId}</button>
                  </div>
                  <div>
                    <span>Password</span>
                    <button onClick={() => copy(roomPassword)}>{roomPassword || "None"}</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </section>

      <footer className="control-bar" aria-label="Meeting controls">
        <button
          className={meeting.mediaState.micOn ? "" : "active-danger"}
          onClick={meeting.toggleMic}
          title={meeting.mediaState.micOn ? "Mute microphone" : "Unmute microphone"}
        >
          {meeting.mediaState.micOn ? <Mic size={21} /> : <MicOff size={21} />}
        </button>
        <button
          className={meeting.mediaState.cameraOn ? "" : "active-danger"}
          onClick={meeting.toggleCamera}
          title={meeting.mediaState.cameraOn ? "Turn camera off" : "Turn camera on"}
        >
          {meeting.mediaState.cameraOn ? <Video size={21} /> : <VideoOff size={21} />}
        </button>
        <button onClick={() => setPanel("chat")} title="Show chat">
          <MessageSquare size={21} />
        </button>
        <button onClick={() => copy(inviteUrl)} title="Copy invite link">
          <Copy size={21} />
        </button>
        <button className="leave-button" onClick={leave} title="Leave call">
          <PhoneOff size={21} />
        </button>
      </footer>
    </main>
  );
}
