import { readToken } from "../services/session.js";

const authMiddleware = async (req, res, next) => {

  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : authHeader;

  if (!token) {
    return res.status(401).json({
      message: "No token"
    });
  }

  try {

    req.user = await readToken(token);

  } catch (err) {

    // A database problem must not look like an expired login
    console.error("Auth check failed:", err.message);

    return res.status(503).json({
      message: "Something went wrong. Please try again."
    });
  }

  if (!req.user) {
    return res.status(401).json({
      message: "Your login has expired. Please log in again."
    });
  }

  next();
};

export default authMiddleware;
