import { Router } from "express";
import { adminStats, listUsers, updateUserPlan } from "../controllers/admin.controller.js";
import { protect, requireAdmin } from "../middleware/auth.js";

export const adminRouter = Router();

adminRouter.use(protect, requireAdmin);
adminRouter.get("/users", listUsers);
adminRouter.patch("/users/:id/plan", updateUserPlan);
adminRouter.get("/stats", adminStats);
