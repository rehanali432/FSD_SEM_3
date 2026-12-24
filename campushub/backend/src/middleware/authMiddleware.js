import User from "../models/User.js";
import { verifyAuthToken } from "../utils/jwt.js";
import { AppError } from "./errorHandler.js";

/**
 * Verifies the Bearer JWT token and attaches the active User document to req.user.
 */
export async function protect(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Authentication required. Please log in.", 401));
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(new AppError("Authentication token is missing.", 401));
  }

  const decoded = verifyAuthToken(token);
  const user = await User.findById(decoded.sub);

  if (!user) {
    return next(new AppError("User account no longer exists.", 401));
  }

  if (!user.isActive) {
    return next(new AppError("This account has been deactivated by an administrator.", 403));
  }

  req.user = user;
  return next();
}
