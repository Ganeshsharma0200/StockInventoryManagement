const { chromium, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const APP_URL = process.env.APP_URL || "http://localhost:5173";
const ARTIFACT_DIR = path.join(__dirname, "..", "test-artifacts");

function uniqueEmail(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}@voicebridge.local`;
}

async function registerAndOnboard(page, user) {
  await page.goto(APP_URL, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /register/i }).click();
  await page.getByLabel(/full name/i).fill(user.name);
  await page.getByLabel(/email/i).fill(user.email);
  await page.getByLabel(/password/i).fill("password123");
  await page.getByRole("button", { name: /create account/i }).click();

  await expect(page.getByText(/voice profile setup/i)).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(/200 words/i)).toBeVisible();

  await page.getByRole("button", { name: /start recording/i }).click();
  await page.waitForTimeout(7000);
  await page.getByRole("button", { name: /stop recording/i }).click();
  await expect(page.locator("audio.audio-preview")).toBeVisible({ timeout: 15000 });
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /save voice profile/i }).click();

  await expect(page.getByText(/main page/i)).toBeVisible({ timeout: 20000 });
}

async function createMeeting(page) {
  await page.getByLabel(/meeting title/i).fill("Live Browser Test Meeting");
  await page.getByRole("button", { name: /^create meeting$/i }).click();
  await expect(page.getByRole("button", { name: /enter room/i })).toBeVisible({ timeout: 15000 });

  const inviteUrl = (await page.locator("code").first().textContent()).trim();
  const roomId = (await page.locator(".secret-grid strong").first().textContent()).trim();
  const password = (await page.locator(".secret-grid strong").nth(1).textContent()).trim();

  if (!inviteUrl.includes(roomId) || !inviteUrl.includes(password)) {
    throw new Error(`Invite URL did not include room ID/password: ${inviteUrl}`);
  }

  return { inviteUrl, roomId, password };
}

async function waitForConnected(page, label) {
  await expect(page.locator(".meeting-status").filter({ hasText: /connected/i })).toBeVisible({ timeout: 45000 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, `${label}-connected.png`), fullPage: true });
}

async function run() {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });

  const contextA = await browser.newContext({
    permissions: ["camera", "microphone"],
    viewport: { width: 1440, height: 950 },
  });
  const contextB = await browser.newContext({
    permissions: ["camera", "microphone"],
    viewport: { width: 1440, height: 950 },
  });
  const contextC = await browser.newContext({
    permissions: ["camera", "microphone"],
    viewport: { width: 1440, height: 950 },
  });

  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();
  const pageC = await contextC.newPage();

  const consoleErrors = [];
  for (const page of [pageA, pageB, pageC]) {
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => consoleErrors.push(error.message));
  }

  try {
    await registerAndOnboard(pageA, {
      name: "Live Tester A",
      email: uniqueEmail("live-a"),
    });
    await pageA.screenshot({ path: path.join(ARTIFACT_DIR, "user-a-dashboard.png"), fullPage: true });

    const meeting = await createMeeting(pageA);
    await pageA.getByRole("button", { name: /enter room/i }).click();
    await expect(pageA.getByText(new RegExp(`Room ${meeting.roomId}`, "i"))).toBeVisible({ timeout: 15000 });

    await registerAndOnboard(pageB, {
      name: "Live Tester B",
      email: uniqueEmail("live-b"),
    });
    await pageB.getByLabel(/meeting url or id/i).fill(meeting.inviteUrl);
    await pageB.getByRole("button", { name: /join meeting/i }).click();

    await waitForConnected(pageA, "user-a");
    await waitForConnected(pageB, "user-b");

    await registerAndOnboard(pageC, {
      name: "Live Tester C",
      email: uniqueEmail("live-c"),
    });
    await pageC.getByLabel(/meeting url or id/i).fill(meeting.inviteUrl);
    await pageC.getByRole("button", { name: /join meeting/i }).click();

    await waitForConnected(pageA, "user-a-three-way");
    await waitForConnected(pageB, "user-b-three-way");
    await waitForConnected(pageC, "user-c");
    await expect(pageA.locator(".video-grid .video-tile")).toHaveCount(3, { timeout: 30000 });
    await expect(pageB.locator(".video-grid .video-tile")).toHaveCount(3, { timeout: 30000 });
    await expect(pageC.locator(".video-grid .video-tile")).toHaveCount(3, { timeout: 30000 });

    await pageA.getByPlaceholder(/message/i).fill("Hello from the live browser test");
    await pageA.getByRole("button", { name: /send message/i }).click();
    await expect(pageB.getByText("Hello from the live browser test")).toBeVisible({ timeout: 10000 });

    await pageA.getByTitle(/voice ai/i).click();
    await expect(pageA.getByText(/voice profile ready/i)).toBeVisible();
    await pageA.locator("textarea").fill("This is a frontend voice AI panel check.");
    await pageA.getByRole("button", { name: /generate cloned translation/i }).click();
    await expect(pageA.locator("audio.audio-preview")).toBeVisible({ timeout: 180000 });
    const generatedAudio = await pageA.locator("audio.audio-preview").getAttribute("src");
    if (!generatedAudio || !generatedAudio.includes("/outputs/")) {
      throw new Error(`Voice AI did not return an output audio URL: ${generatedAudio}`);
    }
    await expect(pageB.getByText(/This is a frontend voice AI panel check/i)).toBeVisible({ timeout: 30000 });
    await expect(pageC.getByText(/This is a frontend voice AI panel check/i)).toBeVisible({ timeout: 30000 });
    await expect(pageB.locator(".voice-message audio")).toHaveCount(1, { timeout: 30000 });
    await expect(pageC.locator(".voice-message audio")).toHaveCount(1, { timeout: 30000 });
    await pageA.screenshot({ path: path.join(ARTIFACT_DIR, "user-a-voice-ai-output.png"), fullPage: true });
    await pageB.screenshot({ path: path.join(ARTIFACT_DIR, "user-b-voice-ai-received.png"), fullPage: true });
    await pageC.screenshot({ path: path.join(ARTIFACT_DIR, "user-c-voice-ai-received.png"), fullPage: true });

    if (consoleErrors.length) {
      throw new Error(`Browser console errors:\n${consoleErrors.join("\n")}`);
    }

    console.log(
      JSON.stringify(
        {
          ok: true,
          roomId: meeting.roomId,
          password: meeting.password,
          inviteUrl: meeting.inviteUrl,
          screenshots: [
            "test-artifacts/user-a-dashboard.png",
            "test-artifacts/user-a-connected.png",
            "test-artifacts/user-b-connected.png",
            "test-artifacts/user-a-three-way-connected.png",
            "test-artifacts/user-b-three-way-connected.png",
            "test-artifacts/user-c-connected.png",
            "test-artifacts/user-a-voice-ai-output.png",
            "test-artifacts/user-b-voice-ai-received.png",
            "test-artifacts/user-c-voice-ai-received.png",
          ],
        },
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
