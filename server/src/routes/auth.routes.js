// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express Router, JWT middleware.

import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  changePassword,
  login,
  me,
  register,
  updateProfile,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts. Try again later." },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", requireAuth, me);
router.put("/me", requireAuth, updateProfile);
router.post("/change-password", requireAuth, authLimiter, changePassword);

export default router;
