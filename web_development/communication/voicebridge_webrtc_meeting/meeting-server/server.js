const cors = require("cors");
const crypto = require("crypto");
const express = require("express");
const fs = require("fs");
const http = require("http");
const multer = require("multer");
const path = require("path");
const { Server } = require("socket.io");

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const MAX_ROOM_PARTICIPANTS = Number(process.env.MAX_ROOM_PARTICIPANTS || 8);
const DATA_DIR = path.join(__dirname, "data");
const UPLOAD_DIR = path.join(__dirname, "uploads");
const VOICE_UPLOAD_DIR = path.join(UPLOAD_DIR, "voices");
const USERS_FILE = path.join(DATA_DIR, "users.json");

const app = express();
const corsOrigin = process.env.CLIENT_ORIGIN
  ? CLIENT_ORIGIN.split(",").map((origin) => origin.trim())
  : "*";

app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(UPLOAD_DIR));

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(VOICE_UPLOAD_DIR, { recursive: true });

if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, "[]", "utf8");
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_request, _file, callback) => callback(null, VOICE_UPLOAD_DIR),
    filename: (request, file, callback) => {
      const extension = path.extname(file.originalname || "") || ".webm";
      const userId = request.user?.id || "guest";
      callback(null, `${userId}-${Date.now()}${extension}`);
    },
  }),
  limits: {
    fileSize: 30 * 1024 * 1024,
  },
});

const sessions = new Map();

app.get("/health", (_request, response) => {
  response.json({
    ok: true,
    service: "voice-bridge-meet-signaling",
    maxRoomParticipants: MAX_ROOM_PARTICIPANTS,
  });
});

function readUsers() {
  return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

function cleanEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function cleanName(name) {
  return String(name || "User").trim().slice(0, 60);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, originalHash] = String(storedHash || "").split(":");
  if (!salt || !originalHash) return false;
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 64, "sha512").toString("hex");
  if (hash.length !== originalHash.length) return false;
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(originalHash, "hex"));
}

function makeToken() {
  return crypto.randomBytes(32).toString("hex");
}

function makeRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const suffix = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `VB-${suffix}`;
}

function makePassword() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    defaultSpeakingLanguage: user.defaultSpeakingLanguage || "hi",
    defaultListeningLanguage: user.defaultListeningLanguage || "en",
    voiceProfile: user.voiceProfile || null,
    recentMeetings: user.recentMeetings || [],
    createdAt: user.createdAt,
  };
}

function authRequired(request, response, next) {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const userId = sessions.get(token);
  if (!userId) {
    response.status(401).json({ message: "Login required." });
    return;
  }

  const user = readUsers().find((candidate) => candidate.id === userId);
  if (!user) {
    sessions.delete(token);
    response.status(401).json({ message: "Login required." });
    return;
  }

  request.user = user;
  request.token = token;
  next();
}

function findMeeting(roomId) {
  const cleanRoomId = normalizeRoomId(roomId);
  for (const user of readUsers()) {
    const meeting = (user.recentMeetings || []).find((candidate) => candidate.roomId === cleanRoomId);
    if (meeting) return meeting;
  }
  return null;
}

app.post("/api/auth/register", (request, response) => {
  const name = cleanName(request.body.name);
  const email = cleanEmail(request.body.email);
  const password = String(request.body.password || "");

  if (!name || !email || password.length < 6) {
    response.status(400).json({ message: "Name, valid email, and 6+ character password are required." });
    return;
  }

  const users = readUsers();
  if (users.some((user) => user.email === email)) {
    response.status(409).json({ message: "Account already exists. Login instead." });
    return;
  }

  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash: hashPassword(password),
    defaultSpeakingLanguage: request.body.speakingLanguage || "hi",
    defaultListeningLanguage: request.body.listeningLanguage || "en",
    voiceProfile: null,
    recentMeetings: [],
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  writeUsers(users);

  const token = makeToken();
  sessions.set(token, user.id);
  response.status(201).json({ token, user: sanitizeUser(user), needsVoiceOnboarding: true });
});

app.post("/api/auth/login", (request, response) => {
  const email = cleanEmail(request.body.email);
  const password = String(request.body.password || "");
  const user = readUsers().find((candidate) => candidate.email === email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    response.status(401).json({ message: "Invalid email or password." });
    return;
  }

  const token = makeToken();
  sessions.set(token, user.id);
  response.json({
    token,
    user: sanitizeUser(user),
    needsVoiceOnboarding: !user.voiceProfile,
  });
});

app.get("/api/auth/me", authRequired, (request, response) => {
  response.json({ user: sanitizeUser(request.user), needsVoiceOnboarding: !request.user.voiceProfile });
});

app.get("/api/voice-profile/me", authRequired, (request, response) => {
  response.json({ voiceProfile: request.user.voiceProfile || null });
});

app.post("/api/voice-profile", authRequired, upload.single("sample"), (request, response) => {
  const consent = request.body.consent === "true";
  if (!consent) {
    response.status(400).json({ message: "Voice consent is required before creating a profile." });
    return;
  }

  if (!request.file) {
    response.status(400).json({ message: "Voice sample file is required." });
    return;
  }

  const users = readUsers();
  const userIndex = users.findIndex((candidate) => candidate.id === request.user.id);
  const sampleUrl = `/uploads/voices/${request.file.filename}`;
  const voiceProfile = {
    id: crypto.randomUUID(),
    status: "training-ready",
    provider: "local-sample",
    sampleUrl,
    consentGiven: true,
    consentText:
      "I confirm this is my own voice and I allow Voice Bridge Meet to create my voice profile for translated meeting audio.",
    storyWords: Number(request.body.storyWords || 200),
    storyLanguage: request.body.storyLanguage || request.user.defaultSpeakingLanguage || "en",
    recordingSeconds: Number(request.body.recordingSeconds || 0),
    trainingNote:
      "Sample captured and stored. XTTS-v2 voice cloning can use this file as the speaker reference in the next AI phase.",
    createdAt: new Date().toISOString(),
  };

  users[userIndex].voiceProfile = voiceProfile;
  writeUsers(users);

  response.status(201).json({ voiceProfile, user: sanitizeUser(users[userIndex]) });
});

app.post("/api/meetings/create", authRequired, (request, response) => {
  const users = readUsers();
  const userIndex = users.findIndex((candidate) => candidate.id === request.user.id);
  const roomId = makeRoomCode();
  const password = makePassword();
  const meeting = {
    id: crypto.randomUUID(),
    roomId,
    password,
    title: String(request.body.title || "Voice Bridge Meeting").trim().slice(0, 80),
    hostId: request.user.id,
    createdAt: new Date().toISOString(),
  };

  users[userIndex].recentMeetings = [meeting, ...(users[userIndex].recentMeetings || [])].slice(0, 12);
  writeUsers(users);

  response.status(201).json({ meeting });
});

app.get("/api/meetings/history", authRequired, (request, response) => {
  response.json({ meetings: request.user.recentMeetings || [] });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    methods: ["GET", "POST"],
  },
});

const rooms = new Map();
const socketRooms = new Map();

function normalizeRoomId(roomId) {
  return String(roomId || "").trim().toUpperCase();
}

function getRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, { participants: new Map() });
  }
  return rooms.get(roomId);
}

function serializeParticipants(roomId) {
  const room = rooms.get(roomId);
  if (!room) return [];
  return Array.from(room.participants.values());
}

function cleanupSocket(socket) {
  const roomId = socketRooms.get(socket.id);
  if (!roomId) return;

  const room = rooms.get(roomId);
  if (room) {
    room.participants.delete(socket.id);
    socket.to(roomId).emit("peer-left", { socketId: socket.id });
    io.to(roomId).emit("participants-updated", {
      participants: serializeParticipants(roomId),
    });

    if (room.participants.size === 0) {
      rooms.delete(roomId);
    }
  }

  socket.leave(roomId);
  socketRooms.delete(socket.id);
}

io.on("connection", (socket) => {
  socket.on("join-room", ({ roomId, password, user }) => {
    const cleanRoomId = normalizeRoomId(roomId);
    if (!cleanRoomId) {
      socket.emit("room-error", { message: "Room code is required." });
      return;
    }

    const meeting = findMeeting(cleanRoomId);
    if (meeting && String(meeting.password) !== String(password || "")) {
      socket.emit("room-error", { message: "Wrong meeting password." });
      return;
    }

    const room = getRoom(cleanRoomId);
    if (!room.participants.has(socket.id) && room.participants.size >= MAX_ROOM_PARTICIPANTS) {
      socket.emit("room-full", {
        message: `Room is full. This room allows up to ${MAX_ROOM_PARTICIPANTS} people.`,
      });
      return;
    }

    socket.join(cleanRoomId);
    socketRooms.set(socket.id, cleanRoomId);

    room.participants.set(socket.id, {
      id: socket.id,
      name: String(user?.name || "Guest").slice(0, 40),
      speakingLanguage: user?.speakingLanguage || "hi",
      listeningLanguage: user?.listeningLanguage || "en",
      micOn: true,
      cameraOn: true,
      joinedAt: Date.now(),
    });

    socket.emit("joined-room", {
      roomId: cleanRoomId,
      selfId: socket.id,
      participants: serializeParticipants(cleanRoomId),
    });

    socket.to(cleanRoomId).emit("peer-joined", {
      participant: room.participants.get(socket.id),
    });

    io.to(cleanRoomId).emit("participants-updated", {
      participants: serializeParticipants(cleanRoomId),
    });
  });

  socket.on("offer", ({ roomId, to, offer }) => {
    if (to) {
      io.to(to).emit("offer", { from: socket.id, offer });
      return;
    }

    socket.to(normalizeRoomId(roomId)).emit("offer", { from: socket.id, offer });
  });

  socket.on("answer", ({ roomId, to, answer }) => {
    if (to) {
      io.to(to).emit("answer", { from: socket.id, answer });
      return;
    }

    socket.to(normalizeRoomId(roomId)).emit("answer", { from: socket.id, answer });
  });

  socket.on("ice-candidate", ({ roomId, to, candidate }) => {
    if (to) {
      io.to(to).emit("ice-candidate", {
        from: socket.id,
        candidate,
      });
      return;
    }

    socket.to(normalizeRoomId(roomId)).emit("ice-candidate", {
      from: socket.id,
      candidate,
    });
  });

  socket.on("participant-status", ({ roomId, status }) => {
    const cleanRoomId = normalizeRoomId(roomId);
    const room = rooms.get(cleanRoomId);
    const participant = room?.participants.get(socket.id);
    if (!participant) return;

    Object.assign(participant, {
      micOn: typeof status?.micOn === "boolean" ? status.micOn : participant.micOn,
      cameraOn: typeof status?.cameraOn === "boolean" ? status.cameraOn : participant.cameraOn,
    });

    io.to(cleanRoomId).emit("participants-updated", {
      participants: serializeParticipants(cleanRoomId),
    });
  });

  socket.on("send-message", ({ roomId, text, sender }) => {
    const cleanText = String(text || "").trim().slice(0, 600);
    const cleanRoomId = normalizeRoomId(roomId);
    if (!cleanText || !cleanRoomId) return;

    io.to(cleanRoomId).emit("chat-message", {
      id: `${socket.id}-${Date.now()}`,
      sender: String(sender || "Guest").slice(0, 40),
      text: cleanText,
      createdAt: Date.now(),
    });
  });

  socket.on("voice-message", ({ roomId, text, audioUrl, sender, language }) => {
    const cleanRoomId = normalizeRoomId(roomId);
    const cleanText = String(text || "").trim().slice(0, 700);
    const cleanAudioUrl = String(audioUrl || "").trim();
    if (!cleanRoomId || !cleanText || !cleanAudioUrl) return;

    io.to(cleanRoomId).emit("voice-message", {
      id: `${socket.id}-voice-${Date.now()}`,
      sender: String(sender || "Guest").slice(0, 40),
      text: cleanText,
      audioUrl: cleanAudioUrl,
      language: String(language || "en").slice(0, 12),
      createdAt: Date.now(),
    });
  });

  socket.on("leave-room", () => {
    cleanupSocket(socket);
  });

  socket.on("disconnect", () => {
    cleanupSocket(socket);
  });
});

server.listen(PORT, () => {
  console.log(`Voice Bridge Meet signaling server running on http://localhost:${PORT}`);
});
