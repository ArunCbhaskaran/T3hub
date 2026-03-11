import { Router } from "express";
import userController from "../controllers/user.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = Router();

// ─── Public Routes ────────────────────────────────────────────────────────────
router.post("/register", userController.register);
router.post("/login", userController.login);
router.post("/google", userController.googleAuth); // ← Google OAuth
router.post("/refresh", userController.refreshToken);
router.post("/send-otp", userController.sendOtp);
router.post("/verify-otp", userController.verifyOtp);
router.post("/forgot-password", userController.forgotPassword);
router.post("/reset-password", userController.resetPassword);

// ─── Protected Routes ─────────────────────────────────────────────────────────
router.get("/me", authMiddleware.protect, userController.getProfile);
router.get("/dashboard", authMiddleware.protect, userController.getDashboard);
router.post("/logout", authMiddleware.protect, userController.logout);
router.put("/upgrade", authMiddleware.protect, userController.upgradeRole);

export default router;
