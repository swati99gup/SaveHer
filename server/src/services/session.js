import jwt from "jsonwebtoken";
import User from "../models/User.js";

const TOKEN_LIFETIME = "30d";

export const createToken = (user) =>
  jwt.sign(
    { id: user._id, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: TOKEN_LIFETIME }
  );

// Returns the logged-in user's details, or null if the token
// is invalid, expired, or older than the last password change
export const readToken = async (token) => {
  let decoded;

  try {
    // maxAge also expires tokens made before they had an expiry
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      maxAge: TOKEN_LIFETIME
    });
  } catch {
    return null;
  }

  const user = await User.findById(decoded.id)
    .select("passwordChangedAt");

  if (!user) return null;

  const changedAt =
    Math.floor((user.passwordChangedAt?.getTime() ?? 0) / 1000);

  return decoded.iat < changedAt ? null : decoded;
};
