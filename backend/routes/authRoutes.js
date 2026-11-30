import express from "express";
import { register, login } from "../controllers/authController.js";
import { createRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();
const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 20 });

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

export default router;