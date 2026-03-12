import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import env from "../config/env.js";
import hashUtil from "../utils/hash.js";
import userRepository from "../repositories/user.repository.js";
import sendEmail from "../utils/sendEmail.js";

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

class UserService {
  // ─── Private Token Helpers ─────────────────────────────────────────────────

  #generateAccessToken(userId, role) {
    return jwt.sign({ id: userId, role }, env.JWT_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES,
    });
  }

  #generateRefreshToken(userId, role) {
    return jwt.sign({ id: userId, role }, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES,
    });
  }

  // ─── Register ──────────────────────────────────────────────────────────────

  async register({ username, email, password, role }) {
    // 1. Duplicate email guard
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      const error = new Error("Email is already registered");
      error.statusCode = 409;
      throw error;
    }

    // 2. Hash password (bcrypt, 12 rounds)
    const hashedPassword = await hashUtil.hash(password, 12);

    // 3. Persist user
    const user = await userRepository.create({
      username,
      email,
      password: hashedPassword,
      role,
    });

    // 4. Issue tokens
    const accessToken = this.#generateAccessToken(user._id, user.role);
    const refreshToken = this.#generateRefreshToken(user._id, user.role);

    // 5. Store hashed refresh token (never store plain token in DB)
    const hashedRefresh = await hashUtil.hash(refreshToken, 10);
    await userRepository.saveRefreshToken(user._id, hashedRefresh);

    return {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }

  // ─── Login ─────────────────────────────────────────────────────────────────

  async login({ email, password }) {
    // 1. Find user with password field
    const user = await userRepository.findByEmailWithPassword(email);
    if (!user) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    // 2. Active account check
    if (user.status !== "Active") {
      const error = new Error(`Your account has been ${user.status.toLowerCase()}`);
      error.statusCode = 403;
      throw error;
    }

    // 3. bcrypt comparison
    const isMatch = await hashUtil.compare(password, user.password);
    if (!isMatch) {
      const error = new Error("Invalid email or password");
      error.statusCode = 401;
      throw error;
    }

    // 4. Issue tokens
    const accessToken = this.#generateAccessToken(user._id, user.role);
    const refreshToken = this.#generateRefreshToken(user._id, user.role);

    // 5. Persist hashed refresh token
    const hashedRefresh = await hashUtil.hash(refreshToken, 10);
    await userRepository.saveRefreshToken(user._id, hashedRefresh);

    return {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }

  // ─── Logout ────────────────────────────────────────────────────────────────

  async logout(userId) {
    await userRepository.clearRefreshToken(userId);
  }

  // ─── Refresh Tokens ────────────────────────────────────────────────────────

  async refreshTokens(incomingRefreshToken) {
    // 1. Verify token signature & expiry
    let decoded;
    try {
      decoded = jwt.verify(incomingRefreshToken, env.JWT_REFRESH_SECRET);
    } catch {
      const error = new Error("Invalid or expired refresh token");
      error.statusCode = 401;
      throw error;
    }

    // 2. Fetch user with stored hash
    const user = await userRepository.findByIdWithToken(decoded.id);
    if (!user || !user.refreshToken) {
      const error = new Error("Refresh token not found — please log in again");
      error.statusCode = 401;
      throw error;
    }

    // 3. Compare incoming plain token vs stored hash (detect reuse attacks)
    const isValid = await hashUtil.compare(
      incomingRefreshToken,
      user.refreshToken,
    );
    if (!isValid) {
      // Possible token reuse — invalidate stored token immediately
      await userRepository.clearRefreshToken(user._id);
      const error = new Error(
        "Refresh token reuse detected — please log in again",
      );
      error.statusCode = 401;
      throw error;
    }

    // 4. Rotate: issue brand-new token pair
    const newAccessToken = this.#generateAccessToken(user._id, user.role);
    const newRefreshToken = this.#generateRefreshToken(user._id, user.role);

    // 5. Persist new hashed refresh token
    const hashedRefresh = await hashUtil.hash(newRefreshToken, 10);
    await userRepository.saveRefreshToken(user._id, hashedRefresh);

    return {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  // ─── Google Auth ───────────────────────────────────────────────────────────

  async googleAuth(credential) {
    // 1. Verify the Google-signed JWT
    let ticket;
    try {
      ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: env.GOOGLE_CLIENT_ID,
      });
    } catch (err) {
      console.error("Google verifyIdToken error:", err);
      const error = new Error("Invalid Google token");
      error.statusCode = 401;
      throw error;
    }

    const payload = ticket.getPayload();
    const { sub: googleId, email, name: fullName, picture: avatar } = payload;

    // 2. Find or create the user
    const { user } = await userRepository.findOrCreateGoogleUser({
      googleId,
      email,
      fullName,
      avatar,
    });

    if (user.status !== "Active") {
      const error = new Error(`Your account has been ${user.status.toLowerCase()}`);
      error.statusCode = 403;
      throw error;
    }

    // 3. Issue tokens (same as normal login)
    const accessToken = this.#generateAccessToken(user._id, user.role);
    const refreshToken = this.#generateRefreshToken(user._id, user.role);

    const hashedRefresh = await hashUtil.hash(refreshToken, 10);
    await userRepository.saveRefreshToken(user._id, hashedRefresh);

    return {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }

  // ─── Upgrade Role ──────────────────────────────────────────────────────────

  async requestRoleUpgrade(userId, updateData) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    if (user.role === "event_manager") {
      const error = new Error("User is already an event manager");
      error.statusCode = 400;
      throw error;
    }

    if (user.roleUpgradeRequest?.status === "pending") {
      const error = new Error("A request is already pending review");
      error.statusCode = 400;
      throw error;
    }

    // Update user info and set request status to pending
    const updatePayload = {
      ...updateData,
      roleUpgradeRequest: {
        status: "pending",
        requestedAt: new Date(),
      },
    };

    const updatedUser = await userRepository.update(userId, updatePayload);

    return {
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        role: updatedUser.role,
        roleUpgradeRequest: updatedUser.roleUpgradeRequest,
      },
    };
  }

  async handleRoleUpgrade(userId, { action, rejectionReason }) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    if (user.roleUpgradeRequest?.status !== "pending") {
      const error = new Error("No pending request found for this user");
      error.statusCode = 400;
      throw error;
    }

    if (action === "approve") {
      user.role = "event_manager";
      user.roleUpgradeRequest.status = "approved";
      user.roleUpgradeRequest.updatedAt = new Date();
    } else if (action === "reject") {
      user.roleUpgradeRequest.status = "rejected";
      user.roleUpgradeRequest.rejectionReason = rejectionReason || "No reason provided";
      user.roleUpgradeRequest.updatedAt = new Date();
    } else {
      const error = new Error("Invalid action. Must be 'approve' or 'reject'");
      error.statusCode = 400;
      throw error;
    }

    // Mark as modified to ensure Mongoose detects changes in nested object if needed
    user.markModified("roleUpgradeRequest");
    await user.save();

    return {
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        roleUpgradeRequest: user.roleUpgradeRequest,
      },
    };

    return {
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        role: updatedUser.role,
        roleUpgradeRequest: updatedUser.roleUpgradeRequest,
      },
    };
  }

  async upgradeRole(userId, updateData) {
    // This is the legacy method, keeping it but it now just calls requestRoleUpgrade
    return this.requestRoleUpgrade(userId, updateData);
  }

  // ─── OTP Services ──────────────────────────────────────────────────────────

  _generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
  }

  async sendOtp(email) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    const otp = this._generateOTP();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now

    await userRepository.updateOtp(user._id, otp, otpExpiry);

    const message = `Your OTP verification code is: ${otp}\nIt will expire in 5 minutes.`;
    await sendEmail(user.email, "Email Verification OTP", message);

    return { message: "OTP sent to email successfully" };
  }

  async verifyOtp(email, otp) {
    const user = await userRepository.findByEmailWithOtp(email);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    if (!user.otp || user.otp !== otp) {
      const error = new Error("Invalid OTP");
      error.statusCode = 400;
      throw error;
    }

    if (new Date() > user.otpExpiry) {
      const error = new Error("OTP has expired");
      error.statusCode = 400;
      throw error;
    }

    await userRepository.markEmailVerified(user._id);

    return { message: "Email verified successfully" };
  }

  async forgotPassword(email) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    const otp = this._generateOTP();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await userRepository.updateOtp(user._id, otp, otpExpiry);

    const message = `You requested a password reset.\nYour OTP code is: ${otp}\nIt will expire in 5 minutes.`;
    await sendEmail(user.email, "Password Reset OTP", message);

    return { message: "Password reset OTP sent to email successfully" };
  }

  async resetPassword(email, otp, newPassword) {
    const user = await userRepository.findByEmailWithOtp(email);
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    if (!user.otp || user.otp !== otp) {
      const error = new Error("Invalid OTP");
      error.statusCode = 400;
      throw error;
    }

    if (new Date() > user.otpExpiry) {
      const error = new Error("OTP has expired");
      error.statusCode = 400;
      throw error;
    }

    const hashedPassword = await hashUtil.hash(newPassword, 12);
    await userRepository.updatePasswordAndClearOtp(user._id, hashedPassword);

    return { message: "Password reset successfully. You can now login." };
  }
}

export default new UserService();
