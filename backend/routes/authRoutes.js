
import express from "express";

import {
  register,
  login,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import { createRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 20,
});

const passwordResetLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

router.post("/forgot-password", passwordResetLimiter, forgotPassword);
router.post("/reset-password/:token", passwordResetLimiter, resetPassword);

export default router;
