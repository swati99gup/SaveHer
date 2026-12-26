import bcrypt from "bcryptjs";
import User, { findUserByEmail } from "../models/User.js";
import {
  issueCode,
  checkCode,
  useCode
} from "../services/authCode.js";
import { createToken } from "../services/session.js";
import { disconnectUser } from "../services/tracking.js";

const MIN_PASSWORD_LENGTH = 8;

const isText = (value) =>
  typeof value === "string" && value.trim() !== "";

const isEmail = (value) =>
  isText(value) &&
  value.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const isUnverified = (user) => user.emailVerified === false;

const serverError = (res, err) => {
  console.error("Auth error:", err.message);

  return res.status(500).json({
    message: "Something went wrong. Please try again."
  });
};

const tooManyCodes = (res) =>
  res.status(429).json({
    message:
      "Please wait before asking for another code. The last one is valid for 10 minutes."
  });

const invalidCode = (res) =>
  res.status(400).json({
    message: "This code is wrong or has expired"
  });

export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body ?? {};

    if (!isText(name) || !isText(email) || !isText(password)) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    if (!isEmail(email)) {
      return res.status(400).json({
        message: "Enter a valid email address"
      });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
      });
    }

    let user = await findUserByEmail(email);

    if (user && !isUnverified(user)) {
      return res.status(409).json({
        message: "An account with this email already exists"
      });
    }

    const details = {
      name: name.trim(),
      password: await bcrypt.hash(password, 10)
    };

    if (!user) {
      user = await User.create({
        ...details,
        email: email.trim().toLowerCase(),
        emailVerified: false
      });
    }

    if (!(await issueCode(user._id, "verify", details))) {
      return tooManyCodes(res);
    }

    return res.status(201).json({
      message: "We emailed you a 6-digit code"
    });

  } catch (err) {
    // Two sign-ups with the same email at the same moment
    if (err.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists"
      });
    }

    return serverError(res, err);
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const { email, password, code } = req.body ?? {};

    if (!isText(email) || !isText(password) || !isText(code)) {
      return res.status(400).json({
        message: "Email, password and code are required"
      });
    }

    const user = await findUserByEmail(email);

    if (
      !user ||
      !isUnverified(user) ||
      !(await checkCode(user._id, "verify", code.trim()))
    ) {
      return invalidCode(res);
    }

    // Stops someone else who signed up with this email from
    // having their password confirmed by the real owner
    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({
        message: "The password doesn't match. Please sign up again."
      });
    }

    const verified = await useCode(user._id, "verify", code.trim(), {
      emailVerified: true
    });

    if (!verified) return invalidCode(res);

    return res.json({ token: createToken(verified) });

  } catch (err) {
    return serverError(res, err);
  }
};

export const resendCode = async (req, res) => {
  try {
    const { email } = req.body ?? {};

    const user = isText(email) && (await findUserByEmail(email));

    if (!user || !isUnverified(user)) {
      return res.status(400).json({
        message: "This email is not waiting to be verified"
      });
    }

    if (!(await issueCode(user._id, "verify"))) {
      return tooManyCodes(res);
    }

    return res.json({ message: "We emailed you a new code" });

  } catch (err) {
    return serverError(res, err);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    if (!isText(email) || !isText(password)) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({
        message: "Invalid password"
      });
    }

    if (isUnverified(user)) {
      return res.status(403).json({
        needsVerification: true,
        message: "Please verify your email first"
      });
    }

    return res.json({ token: createToken(user) });

  } catch (err) {
    return serverError(res, err);
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body ?? {};

    if (!isEmail(email)) {
      return res.status(400).json({
        message: "Enter a valid email address"
      });
    }

    const user = await findUserByEmail(email);

    if (user && !(await issueCode(user._id, "reset"))) {
      return tooManyCodes(res);
    }

    return res.json({
      message:
        "If this email has an account, we sent it a 6-digit code. Check your Spam folder too."
    });

  } catch (err) {
    return serverError(res, err);
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, code, password } = req.body ?? {};

    if (!isText(email) || !isText(code) || !isText(password)) {
      return res.status(400).json({
        message: "Email, code and new password are required"
      });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
      });
    }

    const user = await findUserByEmail(email);

    if (
      !user ||
      !(await checkCode(user._id, "reset", code.trim()))
    ) {
      return invalidCode(res);
    }

    // The code was sent to this address, so the email is verified too
    const updated = await useCode(user._id, "reset", code.trim(), {
      password: await bcrypt.hash(password, 10),
      passwordChangedAt: new Date(),
      emailVerified: true
    });

    if (!updated) return invalidCode(res);

    disconnectUser(updated._id);

    return res.json({
      message: "Password changed. You can log in now."
    });

  } catch (err) {
    return serverError(res, err);
  }
};
