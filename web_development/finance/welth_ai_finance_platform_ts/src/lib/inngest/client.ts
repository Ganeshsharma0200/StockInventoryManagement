import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "ai-finance-platform",
  retryConfig: {
    initialDelayMs: 1000,
    maxAttempts: 3,
  },
});
