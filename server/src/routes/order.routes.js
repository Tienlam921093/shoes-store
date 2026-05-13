// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express Router, REST API, JWT middleware.

import { Router } from "express";
import { createOrder, listOrders } from "../controllers/order.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", requireAuth, listOrders);
router.post("/", requireAuth, createOrder);

export default router;
