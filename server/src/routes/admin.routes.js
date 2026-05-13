// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express Router, JWT admin middleware.

import { Router } from "express";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminSummary,
  listAdminOrders,
  listAdminProducts,
  listAdminUsers,
  updateAdminOrderStatus,
  updateAdminProduct,
} from "../controllers/admin.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/summary", getAdminSummary);
router.get("/products", listAdminProducts);
router.post("/products", createAdminProduct);
router.put("/products/:id", updateAdminProduct);
router.delete("/products/:id", deleteAdminProduct);
router.get("/orders", listAdminOrders);
router.put("/orders/:id/status", updateAdminOrderStatus);
router.get("/users", listAdminUsers);

export default router;
