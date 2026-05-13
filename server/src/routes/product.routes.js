// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express Router, REST API, JWT middleware.

import { Router } from "express";
import { createProduct, getProduct, listProducts } from "../controllers/product.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", listProducts);
router.get("/:slug", getProduct);
router.post("/", requireAuth, requireAdmin, createProduct);

export default router;
