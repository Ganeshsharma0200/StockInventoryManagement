import { Router } from "express";
import { exportCsv, monthlyReport } from "../controllers/report.controller.js";
import { protect } from "../middleware/auth.js";

export const reportRouter = Router();

reportRouter.use(protect);
reportRouter.get("/monthly", monthlyReport);
reportRouter.get("/export-csv", exportCsv);
