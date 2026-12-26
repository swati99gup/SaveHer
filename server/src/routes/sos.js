import express from "express";

import authMiddleware from "../middleware/auth.js";

import {
  createSOS,
  getActiveSOS,
  stopSOS
} from "../controllers/sos.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  createSOS
);

router.get(
  "/active",
  authMiddleware,
  getActiveSOS
);

router.post(
  "/:id/stop",
  authMiddleware,
  stopSOS
);

export default router;