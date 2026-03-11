import jwt from "jsonwebtoken";
import env from "../config/env.js";
import userRepository from "../repositories/user.repository.js";

class AuthMiddleware {
  /**
   * protect — verifies the JWT access token.
   * Reads from httpOnly cookie first; falls back to Authorization header
   * so API clients (Postman, etc.) still work.
   */
  protect = async (req, res, next) => {
    try {
      // 1. Extract token — cookie first, then Authorization header
      let token = req.cookies?.accessToken;

      if (!token) {
        const authHeader = req.headers.authorization;
        if (authHeader?.startsWith("Bearer ")) {
          token = authHeader.split(" ")[1];
        }
      }

      if (!token) {
        const error = new Error("Access token missing — please log in");
        error.statusCode = 401;
        throw error;
      }

      // 2. Verify signature and expiry
      let decoded;
      try {
        decoded = jwt.verify(token, env.JWT_SECRET);
      } catch (err) {
        const isExpired = err.name === "TokenExpiredError";
        const error = new Error(
          isExpired
            ? "Access token expired — please refresh"
            : "Invalid access token",
        );
        error.statusCode = 401;
        throw error;
      }

      // 3. Confirm user still exists
      const user = await userRepository.findById(decoded.id);
      if (!user) {
        const error = new Error("User no longer exists");
        error.statusCode = 401;
        throw error;
      }

      // 4. Confirm account is active
      if (user.status !== "Active") {
        const error = new Error(`Your account has been ${user.status.toLowerCase()}`);
        error.statusCode = 403;
        throw error;
      }

      // 5. Attach safe user object to request
      req.user = {
        _id: user._id,
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      };

      next();
    } catch (error) {
      next(error);
    }
  };

  /**
   * restrictTo — role-based guard. Must be used AFTER protect.
   * Usage: router.delete("/...", authMiddleware.protect, authMiddleware.restrictTo("admin"), handler)
   */
  restrictTo =
    (...roles) =>
    (req, res, next) => {
      if (!roles.includes(req.user?.role)) {
        const error = new Error(
          `Access denied — required role: ${roles.join(" or ")}`,
        );
        error.statusCode = 403;
        return next(error);
      }
      next();
    };
}

export default new AuthMiddleware();
