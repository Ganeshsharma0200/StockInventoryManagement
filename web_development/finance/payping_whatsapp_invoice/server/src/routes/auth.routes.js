import { Router } from "express";
import { login, logout, me, register } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.js";

export const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me", protect, me);
authRouter.post("/logout", protect, logout);
