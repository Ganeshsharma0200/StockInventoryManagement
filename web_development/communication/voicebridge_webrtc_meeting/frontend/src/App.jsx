import { useEffect, useState } from "react";
import { AuthPage } from "./components/AuthPage.jsx";
import { Dashboard } from "./components/Dashboard.jsx";
import { Room } from "./components/Room.jsx";
import { VoiceOnboarding } from "./components/VoiceOnboarding.jsx";
import { apiRequest, clearSession, getToken, readStoredUser, setSession } from "./api.js";

function getRoomFromPath() {
  const match = window.location.pathname.match(/^\/room\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]).toUpperCase() : null;
}

function getPasswordFromUrl(roomId) {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get("pwd") || params.get("password") || "";
  const fromSession = sessionStorage.getItem(`vb-room-${roomId}-password`) || "";
  return fromUrl || fromSession;
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState(readStoredUser);
  const [needsVoiceOnboarding, setNeedsVoiceOnboarding] = useState(false);
  const [roomId, setRoomId] = useState(getRoomFromPath());
  const [roomPassword, setRoomPassword] = useState(() => {
    const currentRoom = getRoomFromPath();
    return currentRoom ? getPasswordFromUrl(currentRoom) : "";
  });

  useEffect(() => {
    const onPopState = () => {
      const nextRoomId = getRoomFromPath();
      setRoomId(nextRoomId);
      setRoomPassword(nextRoomId ? getPasswordFromUrl(nextRoomId) : "");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    async function boot() {
      if (!getToken()) {
        setBooting(false);
        return;
      }

      try {
        const data = await apiRequest("/api/auth/me");
        setSession(getToken(), data.user);
        setUser(data.user);
        setNeedsVoiceOnboarding(data.needsVoiceOnboarding);
      } catch {
        clearSession();
        setUser(null);
        setNeedsVoiceOnboarding(false);
      } finally {
        setBooting(false);
      }
    }

    boot();
  }, []);

  function enterRoom(nextRoomId, password = "") {
    const cleaned = String(nextRoomId || "").trim().toUpperCase();
    if (!cleaned) return;
    sessionStorage.setItem(`vb-room-${cleaned}-password`, password);
    window.history.pushState({}, "", `/room/${encodeURIComponent(cleaned)}${password ? `?pwd=${password}` : ""}`);
    setRoomId(cleaned);
    setRoomPassword(password);
  }

  function leaveRoom() {
    window.history.pushState({}, "", "/");
    setRoomId(null);
    setRoomPassword("");
  }

  function logout() {
    clearSession();
    setUser(null);
    setNeedsVoiceOnboarding(false);
    leaveRoom();
  }

  async function refreshUser() {
    const data = await apiRequest("/api/auth/me");
    setSession(getToken(), data.user);
    setUser(data.user);
    setNeedsVoiceOnboarding(data.needsVoiceOnboarding);
  }

  if (booting) {
    return (
      <main className="loading-shell">
        <div className="loading-mark" />
        <p>Opening Voice Bridge Meet</p>
      </main>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onAuthenticated={(nextUser, onboardingRequired) => {
          setUser(nextUser);
          setNeedsVoiceOnboarding(onboardingRequired);
        }}
      />
    );
  }

  if (needsVoiceOnboarding) {
    return (
      <VoiceOnboarding
        user={user}
        onComplete={(nextUser) => {
          setUser(nextUser);
          setNeedsVoiceOnboarding(false);
        }}
      />
    );
  }

  if (roomId) {
    return (
      <Room
        roomId={roomId}
        roomPassword={roomPassword}
        profile={{
          name: user.name,
          speakingLanguage: user.defaultSpeakingLanguage,
          listeningLanguage: user.defaultListeningLanguage,
        }}
        user={user}
        onLeave={leaveRoom}
      />
    );
  }

  return (
    <Dashboard
      user={user}
      onEnterRoom={enterRoom}
      onLogout={logout}
      onRefreshUser={refreshUser}
    />
  );
}
