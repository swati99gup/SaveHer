import dotenv from "dotenv";
dotenv.config();
import fcmRoutes
from "./routes/fcm.js";
import http from "http";
import aiRoutes from "./routes/ai.js";
import { startTracking } from "./services/tracking.js";

import express from "express";
import mongoose from "mongoose";
import cors from "cors";

import userRoutes from "./routes/user.js";
import sosRoutes from "./routes/sos.js";
import contactRoutes from "./routes/contact.js";

const allowedOrigins = [
  "http://localhost:5173",
  "https://save-her.vercel.app"
];

const app = express();

// Render sits in front of the server, so use the visitor's
// address and not Render's when limiting login attempts
app.set("trust proxy", 1);
const server = http.createServer(app);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: [
      "Content-Type",
      "Authorization"
    ]
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("SafeHer API Running");
});

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));
import authRoutes from "./routes/auth.js";

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/sos", sosRoutes);
app.use(
  "/api/contacts",
  contactRoutes
);
app.use(
  "/api/ai",
  aiRoutes
);
app.use(
  "/api/fcm",
  fcmRoutes
);
startTracking(server, allowedOrigins);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {

  console.log(
    `Server running on port ${PORT}`
  );
});