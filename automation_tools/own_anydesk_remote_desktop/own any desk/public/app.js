const socket = io();

const els = {
  entryPanel: document.querySelector("#entryPanel"),
  workspace: document.querySelector("#workspace"),
  nameInput: document.querySelector("#nameInput"),
  codeInput: document.querySelector("#codeInput"),
  startBtn: document.querySelector("#startBtn"),
  joinBtn: document.querySelector("#joinBtn"),
  entryStatus: document.querySelector("#entryStatus"),
  sessionCode: document.querySelector("#sessionCode"),
  micBtn: document.querySelector("#micBtn"),
  pttBtn: document.querySelector("#pttBtn"),
  requestControlBtn: document.querySelector("#requestControlBtn"),
  revokeControlBtn: document.querySelector("#revokeControlBtn"),
  endBtn: document.querySelector("#endBtn"),
  muteAllBtn: document.querySelector("#muteAllBtn"),
  pendingList: document.querySelector("#pendingList"),
  userList: document.querySelector("#userList"),
  messages: document.querySelector("#messages"),
  chatForm: document.querySelector("#chatForm"),
  chatInput: document.querySelector("#chatInput"),
  voiceStatus: document.querySelector("#voiceStatus"),
  controlBadge: document.querySelector("#controlBadge")
};

const rtcConfig = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
};

let selfId = null;
let state = null;
let localStream = null;
let muted = true;
let pttHeld = false;
let audioAnalyser = null;
let speakingTimer = null;
const peers = new Map();

function nameValue() {
  return els.nameInput.value.trim() || "Guest";
}

function setStatus(text) {
  els.entryStatus.textContent = text || "";
}

function ask(event, payload = {}) {
  return new Promise((resolve) => socket.emit(event, payload, resolve));
}

async function ensureMic() {
  if (localStream) return localStream;
  localStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    },
    video: false
  });
  localStream.getAudioTracks().forEach((track) => {
    track.enabled = false;
  });
  setupSpeakingDetection();
  return localStream;
}

function setLocalMuted(nextMuted, notify = true) {
  muted = nextMuted;
  if (localStream) {
    localStream.getAudioTracks().forEach((track) => {
      track.enabled = !muted;
    });
  }
  els.micBtn.classList.toggle("active", !muted);
  els.micBtn.textContent = muted ? "Mic off" : "Mic on";
  els.voiceStatus.textContent = muted ? "Muted" : "Live";
  if (notify && state) {
    socket.emit("voice:set-muted", { muted });
  }
}

async function toggleMic() {
  try {
    await ensureMic();
    setLocalMuted(!muted);
  } catch (error) {
    alert("Microphone permission was denied or unavailable.");
  }
}

function setupSpeakingDetection() {
  const audioContext = new AudioContext();
  const source = audioContext.createMediaStreamSource(localStream);
  audioAnalyser = audioContext.createAnalyser();
  audioAnalyser.fftSize = 512;
  source.connect(audioAnalyser);
  const data = new Uint8Array(audioAnalyser.frequencyBinCount);
  let lastSpeaking = false;

  speakingTimer = setInterval(() => {
    if (!audioAnalyser || muted) {
      if (lastSpeaking) socket.emit("voice:set-speaking", { speaking: false });
      lastSpeaking = false;
      return;
    }
    audioAnalyser.getByteFrequencyData(data);
    const average = data.reduce((sum, value) => sum + value, 0) / data.length;
    const speaking = average > 14;
    if (speaking !== lastSpeaking) {
      socket.emit("voice:set-speaking", { speaking });
      lastSpeaking = speaking;
    }
  }, 350);
}

async function createPeer(peerId, polite) {
  if (peers.has(peerId)) return peers.get(peerId);
  const pc = new RTCPeerConnection(rtcConfig);
  const audio = document.createElement("audio");
  audio.autoplay = true;
  audio.playsInline = true;
  audio.dataset.peerId = peerId;
  document.body.appendChild(audio);

  pc.ontrack = (event) => {
    audio.srcObject = event.streams[0];
  };
  pc.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit("webrtc:ice-candidate", { to: peerId, candidate: event.candidate });
    }
  };
  pc.onconnectionstatechange = () => {
    if (["failed", "closed", "disconnected"].includes(pc.connectionState)) {
      closePeer(peerId);
    }
  };

  if (localStream) {
    localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));
  }

  const peer = { pc, audio, polite, makingOffer: false };
  peers.set(peerId, peer);
  return peer;
}

function closePeer(peerId) {
  const peer = peers.get(peerId);
  if (!peer) return;
  peer.pc.close();
  peer.audio.remove();
  peers.delete(peerId);
}

async function callPeer(peerId) {
  await ensureMic();
  setLocalMuted(muted, false);
  const peer = await createPeer(peerId, false);
  peer.makingOffer = true;
  await peer.pc.setLocalDescription(await peer.pc.createOffer());
  socket.emit("webrtc:offer", { to: peerId, description: peer.pc.localDescription });
  peer.makingOffer = false;
}

async function handleOffer({ from, description }) {
  await ensureMic();
  setLocalMuted(muted, false);
  const peer = await createPeer(from, true);
  const offerCollision = peer.makingOffer || peer.pc.signalingState !== "stable";
  if (offerCollision && !peer.polite) return;
  await peer.pc.setRemoteDescription(description);
  await peer.pc.setLocalDescription(await peer.pc.createAnswer());
  socket.emit("webrtc:answer", { to: from, description: peer.pc.localDescription });
}

async function renderSession(nextState) {
  state = nextState;
  const self = state.users.find((user) => user.id === selfId);
  const isHost = state.hostId === selfId;
  const hasControl = state.controllerId === selfId;

  els.entryPanel.classList.add("hidden");
  els.workspace.classList.remove("hidden");
  els.sessionCode.textContent = state.code;
  document.querySelectorAll(".host-only").forEach((node) => node.classList.toggle("hidden", !isHost));
  els.requestControlBtn.classList.toggle("hidden", isHost || hasControl);
  els.controlBadge.textContent = hasControl ? "You have control" : `Controlled by ${userName(state.controllerId)}`;

  if (self && self.muted !== muted) {
    setLocalMuted(self.muted, false);
  }

  els.pendingList.innerHTML = "";
  state.pending.forEach((user) => {
    const row = document.createElement("div");
    row.className = "pending";
    row.innerHTML = `<strong>${escapeHtml(user.name)}</strong>`;
    const allow = document.createElement("button");
    allow.textContent = "Allow";
    allow.addEventListener("click", () => ask("join:approve", { userId: user.id, approved: true }));
    const reject = document.createElement("button");
    reject.textContent = "Reject";
    reject.addEventListener("click", () => ask("join:approve", { userId: user.id, approved: false }));
    row.append(allow, reject);
    els.pendingList.append(row);
  });

  els.userList.innerHTML = "";
  state.users.forEach((user) => {
    const row = document.createElement("div");
    row.className = `participant${user.speaking ? " speaking" : ""}`;
    const meta = document.createElement("div");
    meta.innerHTML = `<strong>${escapeHtml(user.name)}${user.id === selfId ? " (you)" : ""}</strong><small>${user.role} · ${user.muted ? "muted" : "voice live"}</small>`;
    const actions = document.createElement("div");
    actions.className = "participant-actions";

    if (isHost && user.id !== selfId) {
      const mute = document.createElement("button");
      mute.textContent = user.muted ? "Unmute" : "Mute";
      mute.addEventListener("click", () => ask("voice:host-mute", { userId: user.id, muted: !user.muted }));
      const control = document.createElement("button");
      control.textContent = state.controllerId === user.id ? "Has control" : "Give control";
      control.disabled = state.controllerId === user.id;
      control.addEventListener("click", () => ask("control:grant", { userId: user.id }));
      actions.append(mute, control);
    }

    row.append(meta, actions);
    els.userList.append(row);
  });
}

function userName(id) {
  const user = state?.users.find((item) => item.id === id);
  return user ? user.name : "host";
}

function appendMessage(message) {
  const row = document.createElement("div");
  row.className = `message ${message.type === "system" ? "system" : ""}`;
  const who = message.type === "system" ? "System" : message.fromName;
  row.innerHTML = `<strong>${escapeHtml(who)}</strong><small>${new Date(message.at).toLocaleTimeString()}</small><div>${escapeHtml(message.text)}</div>`;
  els.messages.append(row);
  els.messages.scrollTop = els.messages.scrollHeight;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

els.startBtn.addEventListener("click", async () => {
  setStatus("Starting session...");
  const result = await ask("session:create", { name: nameValue() });
  if (!result.ok) {
    setStatus(result.error);
    return;
  }
  selfId = result.selfId;
  setLocalMuted(true, false);
  renderSession(result.state);
});

els.joinBtn.addEventListener("click", async () => {
  const code = els.codeInput.value.trim();
  if (!/^\d{6}$/.test(code)) {
    setStatus("Enter a valid 6 digit session code.");
    return;
  }
  setStatus("Waiting for host approval...");
  const result = await ask("session:join", { code, name: nameValue() });
  if (!result.ok) setStatus(result.error);
});

els.micBtn.addEventListener("click", toggleMic);

els.pttBtn.addEventListener("pointerdown", async () => {
  pttHeld = true;
  await ensureMic();
  setLocalMuted(false);
  els.pttBtn.classList.add("active");
});

["pointerup", "pointerleave", "pointercancel"].forEach((eventName) => {
  els.pttBtn.addEventListener(eventName, () => {
    if (!pttHeld) return;
    pttHeld = false;
    setLocalMuted(true);
    els.pttBtn.classList.remove("active");
  });
});

els.requestControlBtn.addEventListener("click", () => ask("control:request"));
els.revokeControlBtn.addEventListener("click", () => ask("control:revoke"));
els.endBtn.addEventListener("click", () => ask("session:end"));
els.muteAllBtn.addEventListener("click", () => {
  state?.users
    .filter((user) => user.id !== selfId)
    .forEach((user) => ask("voice:host-mute", { userId: user.id, muted: true }));
});

els.chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = els.chatInput.value.trim();
  if (!text) return;
  await ask("chat:send", { text });
  els.chatInput.value = "";
});

socket.on("join:approved", async ({ selfId: id, state: nextState }) => {
  selfId = id;
  setStatus("");
  setLocalMuted(true, false);
  renderSession(nextState);
});

socket.on("join:rejected", () => setStatus("Host rejected the join request."));
socket.on("join:request", ({ name }) => appendMessage({ type: "system", text: `${name} wants to join.`, at: Date.now() }));
socket.on("session:state", renderSession);
socket.on("chat:message", appendMessage);
socket.on("control:request", ({ userId, name }) => {
  appendMessage({ type: "system", text: `${name} requested control.`, at: Date.now() });
  if (confirm(`${name} requested control. Grant now?`)) {
    ask("control:grant", { userId });
  }
});
socket.on("voice:force-muted", ({ muted: nextMuted }) => setLocalMuted(nextMuted, false));
socket.on("webrtc:peer-joined", ({ user }) => callPeer(user.id));
socket.on("webrtc:peer-left", ({ userId }) => closePeer(userId));
socket.on("webrtc:offer", (payload) => handleOffer(payload).catch(console.error));
socket.on("webrtc:answer", async ({ from, description }) => {
  const peer = peers.get(from);
  if (peer) await peer.pc.setRemoteDescription(description);
});
socket.on("webrtc:ice-candidate", async ({ from, candidate }) => {
  const peer = peers.get(from);
  if (peer && candidate) await peer.pc.addIceCandidate(candidate);
});
socket.on("session:ended", () => {
  clearInterval(speakingTimer);
  peers.forEach((_, id) => closePeer(id));
  localStream?.getTracks().forEach((track) => track.stop());
  alert("Session ended.");
  location.reload();
});

setLocalMuted(true, false);
