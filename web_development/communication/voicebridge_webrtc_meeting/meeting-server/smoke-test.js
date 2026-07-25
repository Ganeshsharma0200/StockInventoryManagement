const { io } = require("socket.io-client");

const API_URL = process.env.API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`${path} failed: ${data.message || data.detail || response.statusText}`);
  }
  return data;
}

async function registerUser(prefix) {
  const email = `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}@voicebridge.local`;
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: `${prefix} User`,
      email,
      password: "password123",
      speakingLanguage: "hi",
      listeningLanguage: "en",
    }),
  });
}

async function testAuthAndMeeting() {
  const registered = await registerUser("smoke");
  if (!registered.needsVoiceOnboarding) {
    throw new Error("New user should require voice onboarding.");
  }

  const me = await request("/api/auth/me", {
    headers: { Authorization: `Bearer ${registered.token}` },
  });
  if (me.user.email !== registered.user.email) {
    throw new Error("/api/auth/me returned the wrong user.");
  }

  const created = await request("/api/meetings/create", {
    method: "POST",
    headers: { Authorization: `Bearer ${registered.token}` },
    body: JSON.stringify({ title: "Smoke Test Meeting" }),
  });
  if (!created.meeting.roomId || !created.meeting.password) {
    throw new Error("Meeting ID/password was not created.");
  }

  const history = await request("/api/meetings/history", {
    headers: { Authorization: `Bearer ${registered.token}` },
  });
  if (!history.meetings.some((meeting) => meeting.roomId === created.meeting.roomId)) {
    throw new Error("Created meeting was not saved in history.");
  }

  return created.meeting;
}

async function testSocketRoom(meeting) {
  const wrong = io(API_URL, { transports: ["websocket"] });
  const first = io(API_URL, { transports: ["websocket"] });
  const second = io(API_URL, { transports: ["websocket"] });
  const third = io(API_URL, { transports: ["websocket"] });

  const result = {
    wrongBlocked: false,
    firstJoined: false,
    secondJoined: false,
    thirdJoined: false,
  };

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Socket timeout: ${JSON.stringify(result)}`)), 7000);
    const check = () => {
      if (result.wrongBlocked && result.firstJoined && result.secondJoined && result.thirdJoined) {
        clearTimeout(timer);
        resolve();
      }
    };

    wrong.on("connect", () => {
      wrong.emit("join-room", {
        roomId: meeting.roomId,
        password: "000000",
        user: { name: "Wrong Password" },
      });
    });
    wrong.on("room-error", () => {
      result.wrongBlocked = true;
      check();
    });

    first.on("connect", () => {
      first.emit("join-room", {
        roomId: meeting.roomId,
        password: meeting.password,
        user: { name: "First" },
      });
    });
    first.on("joined-room", () => {
      result.firstJoined = true;
      check();
    });

    second.on("connect", () => {
      second.emit("join-room", {
        roomId: meeting.roomId,
        password: meeting.password,
        user: { name: "Second" },
      });
    });
    second.on("joined-room", () => {
      result.secondJoined = true;
      check();
    });

    third.on("connect", () => {
      third.emit("join-room", {
        roomId: meeting.roomId,
        password: meeting.password,
        user: { name: "Third" },
      });
    });
    third.on("joined-room", () => {
      result.thirdJoined = true;
      check();
    });
  });

  [wrong, first, second, third].forEach((client) => client.disconnect());
}

async function run() {
  const meeting = await testAuthAndMeeting();
  await testSocketRoom(meeting);
  console.log("Smoke tests passed");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
