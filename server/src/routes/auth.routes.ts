import { Router } from "express";
import {
  bootstrapAdmin,
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  register,
  resetPassword,
} from "../controllers/auth.controller";
import { authRateLimit } from "../middleware/auth-rate-limit";
import { requireAuth } from "../middleware/auth";

export const authRouter = Router();

authRouter.post("/register", authRateLimit, register);
authRouter.post("/login", authRateLimit, login);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, getCurrentUser);
authRouter.post("/password/forgot", authRateLimit, forgotPassword);
authRouter.post("/password/reset", authRateLimit, resetPassword);
authRouter.post("/bootstrap-admin", authRateLimit, bootstrapAdmin);
