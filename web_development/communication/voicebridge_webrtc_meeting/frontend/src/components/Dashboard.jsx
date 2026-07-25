import { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  Clipboard,
  Copy,
  KeyRound,
  LayoutDashboard,
  Link,
  LogOut,
  MoreVertical,
  Plus,
  Settings,
  ShieldCheck,
  UserRound,
  Video,
  Waves,
} from "lucide-react";
import { apiRequest } from "../api.js";

function languageLabel(code) {
  return code === "hi" ? "Hindi" : "English";
}

function parseMeetingInput(input) {
  const value = String(input || "").trim();
  const urlMatch = value.match(/\/room\/([^/?#]+)/i);
  if (!urlMatch) {
    return { roomId: value.toUpperCase(), password: "" };
  }

  let password = "";
  try {
    const parsedUrl = new URL(value);
    password = parsedUrl.searchParams.get("pwd") || parsedUrl.searchParams.get("password") || "";
  } catch {
    const queryMatch = value.match(/[?&](?:pwd|password)=([^&#]+)/i);
    password = queryMatch ? decodeURIComponent(queryMatch[1]) : "";
  }

  return {
    roomId: decodeURIComponent(urlMatch[1]).toUpperCase(),
    password,
  };
}

export function Dashboard({ user, onEnterRoom, onLogout, onRefreshUser }) {
  const [meetingTitle, setMeetingTitle] = useState("Quick Voice Bridge Call");
  const [joinValue, setJoinValue] = useState("");
  const [joinPassword, setJoinPassword] = useState("");
  const [createdMeeting, setCreatedMeeting] = useState(null);
  const [history, setHistory] = useState(user.recentMeetings || []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiRequest("/api/meetings/history")
      .then((data) => setHistory(data.meetings || []))
      .catch(() => {});
  }, []);

  const inviteUrl = useMemo(() => {
    if (!createdMeeting) return "";
    return `${window.location.origin}/room/${encodeURIComponent(createdMeeting.roomId)}?pwd=${createdMeeting.password}`;
  }, [createdMeeting]);

  async function createMeeting() {
    setBusy(true);
    setError("");
    try {
      const data = await apiRequest("/api/meetings/create", {
        method: "POST",
        body: JSON.stringify({ title: meetingTitle }),
      });
      setCreatedMeeting(data.meeting);
      setHistory((current) => [data.meeting, ...current]);
      onRefreshUser?.();
    } catch (meetingError) {
      setError(meetingError.message);
    } finally {
      setBusy(false);
    }
  }

  function copy(value) {
    navigator.clipboard.writeText(value);
  }

  function joinMeeting(event) {
    event.preventDefault();
    const parsedMeeting = parseMeetingInput(joinValue);
    const roomId = parsedMeeting.roomId;
    if (!roomId) return;
    onEnterRoom(roomId, joinPassword || parsedMeeting.password);
  }

  return (
    <main className="dashboard-shell">
      <aside className="app-sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark small" aria-hidden="true">
            <Waves size={22} />
          </div>
          <strong>Voice Bridge</strong>
        </div>
        <nav>
          <button className="selected">
            <LayoutDashboard size={19} />
            Dashboard
          </button>
          <button>
            <Video size={19} />
            Meetings
          </button>
          <button>
            <Waves size={19} />
            Voice Profile
          </button>
          <button>
            <Settings size={19} />
            Settings
          </button>
        </nav>
        <button className="sidebar-logout" onClick={onLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">Main page</p>
            <h1>Welcome, {user.name}</h1>
          </div>
          <button className="icon-soft" title="More">
            <MoreVertical size={21} />
          </button>
        </header>

        <div className="profile-strip">
          <div>
            <UserRound size={19} />
            <span>{languageLabel(user.defaultSpeakingLanguage)} speaker</span>
          </div>
          <div>
            <ShieldCheck size={19} />
            <span>{user.voiceProfile ? "Voice profile ready" : "Voice setup needed"}</span>
          </div>
          <div>
            <Waves size={19} />
            <span>Local AI clone pipeline</span>
          </div>
        </div>

        <section className="dashboard-grid">
          <article className="workspace-card create-card">
            <div className="card-title">
              <div>
                <p className="eyebrow">Create</p>
                <h2>New group meeting</h2>
              </div>
              <Plus size={22} />
            </div>

            <label>
              <span>Meeting title</span>
              <input value={meetingTitle} onChange={(event) => setMeetingTitle(event.target.value)} />
            </label>

            <button className="primary-action" type="button" onClick={createMeeting} disabled={busy}>
              <Video size={19} />
              {busy ? "Creating" : "Create meeting"}
            </button>

            {createdMeeting && (
              <div className="meeting-secret-box">
                <div>
                  <span>Meeting URL</span>
                  <button onClick={() => copy(inviteUrl)} title="Copy meeting URL">
                    <Copy size={17} />
                  </button>
                  <code>{inviteUrl}</code>
                </div>
                <div className="secret-grid">
                  <div>
                    <span>ID</span>
                    <strong>{createdMeeting.roomId}</strong>
                  </div>
                  <div>
                    <span>Password</span>
                    <strong>{createdMeeting.password}</strong>
                  </div>
                </div>
                <button
                  className="secondary-action wide"
                  type="button"
                  onClick={() => onEnterRoom(createdMeeting.roomId, createdMeeting.password)}
                >
                  <Video size={18} />
                  Enter room
                </button>
              </div>
            )}

            {error && <p className="form-error">{error}</p>}
          </article>

          <article className="workspace-card">
            <div className="card-title">
              <div>
                <p className="eyebrow">Join</p>
                <h2>Use URL, ID, and password</h2>
              </div>
              <KeyRound size={22} />
            </div>
            <form className="stack-form" onSubmit={joinMeeting}>
              <label>
                <span>Meeting URL or ID</span>
                <input value={joinValue} onChange={(event) => setJoinValue(event.target.value)} placeholder="VB-82KD" />
              </label>
              <label>
                <span>Password</span>
                <input
                  value={joinPassword}
                  onChange={(event) => setJoinPassword(event.target.value)}
                  placeholder="6 digit password"
                />
              </label>
              <button className="primary-action" type="submit" disabled={!joinValue.trim()}>
                <Link size={19} />
                Join meeting
              </button>
            </form>
          </article>

          <article className="workspace-card voice-card">
            <div className="card-title">
              <div>
                <p className="eyebrow">Voice clone</p>
                <h2>Consent-based profile</h2>
              </div>
              <Waves size={22} />
            </div>
            <p className="muted-copy">
              Your recorded story is saved as a local speaker reference. The next AI phase will connect XTTS-v2 for
              delayed same-speaker translated voice.
            </p>
            <div className="feature-stack">
              <span>Noise-suppressed sample capture</span>
              <span>Voice consent stored</span>
              <span>Ready for local AI voice generation</span>
            </div>
          </article>

          <article className="workspace-card history-card">
            <div className="card-title">
              <div>
                <p className="eyebrow">History</p>
                <h2>Recent meetings</h2>
              </div>
              <CalendarClock size={22} />
            </div>
            <div className="history-list">
              {history.length === 0 && <p className="empty-message">No meetings yet</p>}
              {history.map((meeting) => (
                <button key={meeting.id} onClick={() => onEnterRoom(meeting.roomId, meeting.password)}>
                  <Clipboard size={17} />
                  <span>{meeting.title}</span>
                  <strong>{meeting.roomId}</strong>
                </button>
              ))}
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
