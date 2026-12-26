import express from "express";
import {
  signup,
  verifyEmail,
  resendCode,
  login,
  forgotPassword,
  resetPassword
} from "../controllers/auth.js";

import { loginLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/verify-email", verifyEmail);
router.post("/resend-code", resendCode);
router.post("/login", loginLimiter, login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
