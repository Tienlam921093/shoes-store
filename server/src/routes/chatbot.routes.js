// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express Router, REST API chatbot endpoint.

import { Router } from "express";
import { askChatbot } from "../controllers/chatbot.controller.js";

const router = Router();

router.post("/", askChatbot);

export default router;
