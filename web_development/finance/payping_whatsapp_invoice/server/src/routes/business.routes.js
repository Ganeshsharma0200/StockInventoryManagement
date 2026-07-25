import { Router } from "express";
import { getBusiness, uploadBusinessLogo, upsertBusiness } from "../controllers/business.controller.js";
import { protect } from "../middleware/auth.js";
import { uploadLogo } from "../middleware/upload.js";

export const businessRouter = Router();

businessRouter.use(protect);
businessRouter.get("/", getBusiness);
businessRouter.post("/", upsertBusiness);
businessRouter.put("/", upsertBusiness);
businessRouter.post("/logo", uploadLogo.single("logo"), uploadBusinessLogo);
