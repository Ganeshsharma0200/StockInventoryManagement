export type UseCase = "streaming" | "video-calls" | "gaming" | "remote-work" | "general";

export function checkInternetQuality(input: {
  download: number;
  upload: number;
  ping: number;
  jitter: number;
  packetLoss: number;
  useCase: UseCase;
}) {
  let score = 100;
  if (input.download < 25) score -= 22;
  if (input.upload < 5) score -= 18;
  if (input.ping > 80) score -= 18;
  if (input.jitter > 30) score -= 14;
  if (input.packetLoss > 1) score -= 20;
  if (input.useCase === "gaming" && input.ping > 50) score -= 10;
  if (input.useCase === "video-calls" && input.upload < 10) score -= 8;
  const clamped = Math.max(0, Math.min(100, score));
  const quality = clamped >= 85 ? "Excellent" : clamped >= 70 ? "Good" : clamped >= 50 ? "Fair" : "Poor";
  const issues = [
    input.download < 25 ? "Download speed may limit HD streaming or large downloads." : "",
    input.upload < 5 ? "Upload speed may limit video calls and cloud backups." : "",
    input.ping > 80 ? "High ping can make calls and games feel delayed." : "",
    input.jitter > 30 ? "High jitter can cause choppy audio or video." : "",
    input.packetLoss > 1 ? "Packet loss can cause freezes, drops, and retries." : "",
  ].filter(Boolean);
  return { score: clamped, quality, issues: issues.length ? issues : ["This connection looks suitable for the selected use case."] };
}
