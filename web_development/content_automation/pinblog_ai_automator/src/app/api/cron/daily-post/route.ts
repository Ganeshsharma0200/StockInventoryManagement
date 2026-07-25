import { ok, route } from "@/lib/api";
import { requireCronSecret } from "@/lib/auth";
import { runDueDailyOrders } from "@/lib/services/automation";

export const runtime = "nodejs";

export const GET = route(async (req) => {
  requireCronSecret(req);
  const summary = await runDueDailyOrders();
  return ok(summary);
});

