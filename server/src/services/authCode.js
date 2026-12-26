import crypto from "crypto";
import User from "../models/User.js";
import { sendCodeMail } from "./emailService.js";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const CODE_LIFETIME = 10 * MINUTE;
const RESEND_WAIT = MINUTE;
const MAX_SENDS_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

const hashCode = (userId, purpose, code) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(`${userId}:${purpose}:${code}`)
    .digest("hex");

// Emails a new code. `changes` are saved together with it.
// Returns false if codes are being requested too often.
export const issueCode = async (userId, purpose, changes = {}) => {
  const user = await User.findById(userId).select("+authCode");
  const previous = user.authCode;
  const now = Date.now();

  if (previous && now - previous.sentAt < RESEND_WAIT) return false;

  const sameHour = previous && now - previous.windowStart < HOUR;
  const sends = sameHour ? previous.sends : 0;

  if (sends >= MAX_SENDS_PER_HOUR) return false;

  const code = String(crypto.randomInt(1000000)).padStart(6, "0");

  const saved = await User.findOneAndUpdate(
    // Only matches if no other request has just issued a code
    { _id: userId, "authCode.sentAt": previous?.sentAt ?? null },
    {
      $set: {
        ...changes,
        authCode: {
          hash: hashCode(userId, purpose, code),
          purpose,
          expiresAt: now + CODE_LIFETIME,
          attempts: 0,
          sentAt: now,
          sends: sends + 1,
          windowStart: sameHour ? previous.windowStart : now
        }
      }
    }
  );

  if (!saved) return false;

  try {
    await sendCodeMail(user.email, code, purpose);
  } catch (err) {
    // Nothing was delivered, so let the user try again straight away
    await User.updateOne({ _id: userId }, { $unset: { authCode: 1 } });
    throw err;
  }

  return true;
};

// Every check counts as an attempt, so codes can't be guessed
export const checkCode = async (userId, purpose, code) => {
  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      "authCode.purpose": purpose,
      "authCode.expiresAt": { $gt: new Date() },
      "authCode.attempts": { $lt: MAX_ATTEMPTS }
    },
    { $inc: { "authCode.attempts": 1 } },
    { returnDocument: "after" }
  ).select("+authCode");

  return Boolean(user) &&
    user.authCode.hash === hashCode(userId, purpose, code);
};

// Saves `changes` and removes the code. Returns null if it was already used.
export const useCode = (userId, purpose, code, changes) =>
  User.findOneAndUpdate(
    { _id: userId, "authCode.hash": hashCode(userId, purpose, code) },
    { $set: changes, $unset: { authCode: 1 } },
    { returnDocument: "after" }
  );
