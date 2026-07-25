import { Router } from "express";
import { getDashboardStats, overdueInvoices, recentInvoices } from "../controllers/dashboard.controller.js";
import { protect } from "../middleware/auth.js";

export const dashboardRouter = Router();

dashboardRouter.use(protect);
dashboardRouter.get("/stats", getDashboardStats);
dashboardRouter.get("/recent-invoices", recentInvoices);
dashboardRouter.get("/overdue", overdueInvoices);
