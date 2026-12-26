import { rateLimit, ipKeyGenerator } from "express-rate-limit";

const MINUTE = 60 * 1000;

const limitReached = (text) => ({ message: text, error: text });

// Counts failed logins for one email from one address
export const loginLimiter = rateLimit({
  windowMs: 15 * MINUTE,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)}:${
      String(req.body?.email).trim().toLowerCase()
    }`,
  message: limitReached(
    "Too many wrong attempts. Try again in 15 minutes or reset your password."
  )
});

// Runs after the login check, so it counts per user
export const aiLimiter = rateLimit({
  windowMs: 60 * MINUTE,
  limit: 30,
  keyGenerator: (req) => req.user.id,
  message: limitReached(
    "You've asked a lot of questions. Please try again later."
  )
});
