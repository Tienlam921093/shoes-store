// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express Router, JWT middleware.

import { Router } from "express";
import {
  changePassword,
  login,
  me,
  register,
  updateProfile,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, me);
router.put("/me", requireAuth, updateProfile);
router.post("/change-password", requireAuth, changePassword);

export default router;
