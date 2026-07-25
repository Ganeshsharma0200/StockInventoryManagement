const crypto = require("crypto");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const SESSION_TTL_MS = 10 * 60 * 1000;

app.use(express.static("public"));

const sessions = new Map();

function createCode() {
  let code;
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
  } while (sessions.has(code));
  return code;
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    role: user.role,
    muted: user.muted,
    deafened: user.deafened,
    micAllowed: user.micAllowed,
    speaking: user.speaking,
    connected: user.connected
  };
}

function roomState(session) {
  return {
    code: session.code,
    hostId: session.hostId,
    controllerId: session.controllerId,
    users: Array.from(session.users.values()).map(publicUser),
    pending: Array.from(session.pending.values()).map((user) => ({
      id: user.id,
      name: user.name,
      requestedAt: user.requestedAt
    }))
  };
}

function emitState(session) {
  io.to(session.code).emit("session:state", roomState(session));
}

function getSession(code) {
  return sessions.get(String(code || "").trim());
}

function getUser(session, socketId) {
  return session?.users.get(socketId);
}

function isHost(session, socketId) {
  return session?.hostId === socketId;
}

function systemMessage(session, text) {
  io.to(session.code).emit("chat:message", {
    id: crypto.randomUUID(),
    type: "system",
    text,
    at: Date.now()
  });
}

setInterval(() => {
  const now = Date.now();
  for (const [code, session] of sessions) {
    if (session.ended || now - session.createdAt > SESSION_TTL_MS && session.users.size === 0) {
      sessions.delete(code);
    }
  }
}, 60_000);

io.on("connection", (socket) => {
  socket.on("session:create", ({ name }, reply) => {
    const code = createCode();
    const hostName = String(name || "Host").slice(0, 40);
    const session = {
      code,
      hostId: socket.id,
      controllerId: socket.id,
      createdAt: Date.now(),
      ended: false,
      users: new Map(),
      pending: new Map()
    };

    session.users.set(socket.id, {
      id: socket.id,
      name: hostName,
      role: "host",
      muted: true,
      deafened: false,
      micAllowed: true,
      speaking: false,
      connected: true
    });

    sessions.set(code, session);
    socket.join(code);
    socket.data.sessionCode = code;
    socket.data.approved = true;

    reply?.({ ok: true, code, selfId: socket.id, state: roomState(session) });
    systemMessage(session, `${hostName} started the session.`);
    emitState(session);
  });

  socket.on("session:join", ({ code, name }, reply) => {
    const session = getSession(code);
    const userName = String(name || "Guest").slice(0, 40);

    if (!session || session.ended) {
      reply?.({ ok: false, error: "Session not found or already ended." });
      return;
    }

    session.pending.set(socket.id, {
      id: socket.id,
      name: userName,
      requestedAt: Date.now()
    });
    socket.data.sessionCode = session.code;
    socket.data.approved = false;

    io.to(session.hostId).emit("join:request", {
      id: socket.id,
      name: userName,
      requestedAt: Date.now()
    });
    reply?.({ ok: true, waiting: true });
    emitState(session);
  });

  socket.on("join:approve", ({ userId, approved }, reply) => {
    const session = getSession(socket.data.sessionCode);
    if (!session || !isHost(session, socket.id)) {
      reply?.({ ok: false, error: "Only host can approve users." });
      return;
    }

    const pending = session.pending.get(userId);
    if (!pending) {
      reply?.({ ok: false, error: "Join request not found." });
      return;
    }

    session.pending.delete(userId);
    const target = io.sockets.sockets.get(userId);
    if (!approved || !target) {
      target?.emit("join:rejected");
      reply?.({ ok: true });
      emitState(session);
      return;
    }

    const user = {
      id: userId,
      name: pending.name,
      role: "viewer",
      muted: true,
      deafened: false,
      micAllowed: true,
      speaking: false,
      connected: true
    };
    session.users.set(userId, user);
    target.join(session.code);
    target.data.sessionCode = session.code;
    target.data.approved = true;
    target.emit("join:approved", {
      code: session.code,
      selfId: userId,
      state: roomState(session)
    });
    target.to(session.code).emit("webrtc:peer-joined", { user: publicUser(user) });
    systemMessage(session, `${user.name} joined.`);
    emitState(session);
    reply?.({ ok: true });
  });

  socket.on("voice:set-muted", ({ muted }, reply) => {
    const session = getSession(socket.data.sessionCode);
    const user = getUser(session, socket.id);
    if (!session || !user) {
      reply?.({ ok: false, error: "Not in a session." });
      return;
    }
    user.muted = Boolean(muted);
    user.speaking = false;
    emitState(session);
    reply?.({ ok: true });
  });

  socket.on("voice:set-speaking", ({ speaking }) => {
    const session = getSession(socket.data.sessionCode);
    const user = getUser(session, socket.id);
    if (!session || !user || user.muted) return;
    user.speaking = Boolean(speaking);
    emitState(session);
  });

  socket.on("voice:host-mute", ({ userId, muted }, reply) => {
    const session = getSession(socket.data.sessionCode);
    if (!session || !isHost(session, socket.id)) {
      reply?.({ ok: false, error: "Only host can mute users." });
      return;
    }
    const user = session.users.get(userId);
    if (!user) {
      reply?.({ ok: false, error: "User not found." });
      return;
    }
    user.muted = Boolean(muted);
    user.speaking = false;
    io.to(userId).emit("voice:force-muted", { muted: user.muted });
    systemMessage(session, `${user.name} was ${user.muted ? "muted" : "unmuted"} by host.`);
    emitState(session);
    reply?.({ ok: true });
  });

  socket.on("control:request", (payload, reply) => {
    const session = getSession(socket.data.sessionCode);
    const user = getUser(session, socket.id);
    if (!session || !user) {
      reply?.({ ok: false, error: "Not in a session." });
      return;
    }
    io.to(session.hostId).emit("control:request", {
      userId: socket.id,
      name: user.name,
      at: Date.now()
    });
    reply?.({ ok: true });
  });

  socket.on("control:grant", ({ userId }, reply) => {
    const session = getSession(socket.data.sessionCode);
    if (!session || !isHost(session, socket.id)) {
      reply?.({ ok: false, error: "Only host can grant control." });
      return;
    }
    if (!session.users.has(userId)) {
      reply?.({ ok: false, error: "User not found." });
      return;
    }
    session.controllerId = userId;
    for (const user of session.users.values()) {
      if (user.role === "controller") user.role = "viewer";
    }
    const controller = session.users.get(userId);
    if (controller.role !== "host") controller.role = "controller";
    systemMessage(session, `${controller.name} now has control.`);
    emitState(session);
    reply?.({ ok: true });
  });

  socket.on("control:revoke", (payload, reply) => {
    const session = getSession(socket.data.sessionCode);
    if (!session || !isHost(session, socket.id)) {
      reply?.({ ok: false, error: "Only host can revoke control." });
      return;
    }
    session.controllerId = session.hostId;
    for (const user of session.users.values()) {
      if (user.role === "controller") user.role = "viewer";
    }
    systemMessage(session, "Host took control back.");
    emitState(session);
    reply?.({ ok: true });
  });

  socket.on("chat:send", ({ text }, reply) => {
    const session = getSession(socket.data.sessionCode);
    const user = getUser(session, socket.id);
    const clean = String(text || "").trim().slice(0, 500);
    if (!session || !user || !clean) {
      reply?.({ ok: false });
      return;
    }
    io.to(session.code).emit("chat:message", {
      id: crypto.randomUUID(),
      type: "user",
      fromId: user.id,
      fromName: user.name,
      text: clean,
      at: Date.now()
    });
    reply?.({ ok: true });
  });

  socket.on("session:end", (payload, reply) => {
    const session = getSession(socket.data.sessionCode);
    if (!session || !isHost(session, socket.id)) {
      reply?.({ ok: false, error: "Only host can end session." });
      return;
    }
    session.ended = true;
    io.to(session.code).emit("session:ended");
    for (const id of session.users.keys()) {
      io.sockets.sockets.get(id)?.leave(session.code);
    }
    sessions.delete(session.code);
    reply?.({ ok: true });
  });

  socket.on("webrtc:offer", ({ to, description }) => {
    socket.to(to).emit("webrtc:offer", { from: socket.id, description });
  });

  socket.on("webrtc:answer", ({ to, description }) => {
    socket.to(to).emit("webrtc:answer", { from: socket.id, description });
  });

  socket.on("webrtc:ice-candidate", ({ to, candidate }) => {
    socket.to(to).emit("webrtc:ice-candidate", { from: socket.id, candidate });
  });

  socket.on("disconnect", () => {
    const session = getSession(socket.data.sessionCode);
    if (!session) return;

    session.pending.delete(socket.id);
    const user = session.users.get(socket.id);
    if (user) {
      user.connected = false;
      session.users.delete(socket.id);
      socket.to(session.code).emit("webrtc:peer-left", { userId: socket.id });
      systemMessage(session, `${user.name} left.`);
    }

    if (session.hostId === socket.id) {
      io.to(session.code).emit("session:ended");
      sessions.delete(session.code);
      return;
    }

    if (session.controllerId === socket.id) {
      session.controllerId = session.hostId;
    }

    emitState(session);
  });
});

server.listen(PORT, () => {
  console.log(`Own Any Desk Voice MVP running at http://localhost:${PORT}`);
});
