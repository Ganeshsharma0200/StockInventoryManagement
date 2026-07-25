import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import {
  processRecurringTransactions,
  sendBudgetAlerts,
  generateMonthlyReport,
} from "@/lib/inngest/functions";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [processRecurringTransactions, sendBudgetAlerts, generateMonthlyReport],
});
