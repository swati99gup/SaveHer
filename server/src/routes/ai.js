import express from "express";
import authMiddleware 
from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import {
  getAIResponse,
  getChatHistory
}
from "../controllers/aiController.js";

const router =
  express.Router();

router.post(
  "/",
  authMiddleware,
  aiLimiter,
  getAIResponse
);
router.get(
  "/history",
  authMiddleware,
  getChatHistory
);


export default router;