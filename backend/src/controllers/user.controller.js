import userService from "../services/user.service.js";
import responseUtil from "../utils/response.js";
import env from "../config/env.js";
import Tournament from "../models/tournament.model.js";
import TournamentRequest from "../models/tournamentRequest.model.js";
import Team from "../models/team.model.js";

const isProduction = env.NODE_ENV === "production";

// ─── Cookie configs ────────────────────────────────────────────────────────────
const accessCookieOptions = {
  httpOnly: true, // JS cannot read it
  secure: isProduction, // HTTPS only in production
  sameSite: "Lax",
  maxAge: 15 * 60 * 1000, // 15 minutes
};

const refreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "Lax",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const clearCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "Lax",
};

class UserController {
  // ─── Register ───────────────────────────────────────────────────────────────

  register = async (req, res, next) => {
    try {
      const { username, email, password } = req.body;

      if (!username || !email || !password) {
        const error = new Error("username, email, and password are required");
        error.statusCode = 400;
        throw error;
      }

      const result = await userService.register({
        username,
        email,
        password,
        role: "team_manager",
      });

      // ── Set both tokens as httpOnly cookies ──────────────────────────────
      res.cookie("accessToken", result.accessToken, accessCookieOptions);
      res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

      return responseUtil.success(res, 201, "Registration successful", {
        user: result.user,
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Login ──────────────────────────────────────────────────────────────────

  login = async (req, res, next) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        const error = new Error("email and password are required");
        error.statusCode = 400;
        throw error;
      }

      const result = await userService.login({ email, password });

      // ── Set both tokens as httpOnly cookies ──────────────────────────────
      res.cookie("accessToken", result.accessToken, accessCookieOptions);
      res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

      return responseUtil.success(res, 200, "Login successful", {
        user: result.user,
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Logout ─────────────────────────────────────────────────────────────────

  logout = async (req, res, next) => {
    try {
      await userService.logout(req.user.id);

      // ── Clear both cookies ───────────────────────────────────────────────
      res.clearCookie("accessToken", clearCookieOptions);
      res.clearCookie("refreshToken", clearCookieOptions);

      return responseUtil.success(res, 200, "Logged out successfully");
    } catch (error) {
      next(error);
    }
  };

  // ─── Refresh Access Token ───────────────────────────────────────────────────

  refreshToken = async (req, res, next) => {
    try {
      const token = req.cookies?.refreshToken;

      if (!token) {
        const error = new Error("No refresh token provided");
        error.statusCode = 401;
        throw error;
      }

      const result = await userService.refreshTokens(token);

      // ── Rotate: issue new cookie pair ────────────────────────────────────
      res.cookie("accessToken", result.accessToken, accessCookieOptions);
      res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

      return responseUtil.success(res, 200, "Token refreshed", {
        user: result.user,
      });
    } catch (error) {
      res.clearCookie("accessToken", clearCookieOptions);
      res.clearCookie("refreshToken", clearCookieOptions);
      next(error);
    }
  };

  // ─── Google Auth ─────────────────────────────────────────────────────────────

  googleAuth = async (req, res, next) => {
    try {
      const { credential } = req.body;

      if (!credential) {
        const error = new Error("Google credential is required");
        error.statusCode = 400;
        throw error;
      }

      const result = await userService.googleAuth(credential);

      res.cookie("accessToken", result.accessToken, accessCookieOptions);
      res.cookie("refreshToken", result.refreshToken, refreshCookieOptions);

      return responseUtil.success(res, 200, "Google login successful", {
        user: result.user,
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Upgrade Role ────────────────────────────────────────────────────────────

  upgradeRole = async (req, res, next) => {
    try {
      const userId = req.user.id; // From authMiddleware

      const { esportsName, fullName, email, phone, hostedGame } = req.body;

      if (!esportsName || !fullName || !phone || !hostedGame) {
        const error = new Error(
          "Esports Name, Manager Name, Phone, and Hosted Game are required to upgrade",
        );
        error.statusCode = 400;
        throw error;
      }

      const updateData = { esportsName, fullName, phone, hostedGame };
      if (email && email.trim() !== "") {
        updateData.email = email;
      }

      const result = await userService.upgradeRole(userId, updateData);
      
      return responseUtil.success(
        res,
        200,
        "Role upgrade request submitted to Admin for review",
        {
          user: result.user,
        },
      );
    } catch (error) {
      next(error);
    }
  };

  // ─── Get Profile ─────────────────────────────────────────────────────────────

  getProfile = async (req, res, next) => {
    try {
      const userId = req.user.id; // From authMiddleware

      // user.service.js doesn't have a getProfile per se, so let's import the repo locally
      const { default: userRepository } =
        await import("../repositories/user.repository.js");
      const user = await userRepository.findById(userId);

      if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
      }

      return responseUtil.success(res, 200, "Profile retrieved successfully", {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          fullName: user.fullName,
          esportsName: user.esportsName,
          phone: user.phone,
          hostedGame: user.hostedGame,
          roleUpgradeRequest: user.roleUpgradeRequest,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Get Dashboard ───────────────────────────────────────────────────────────

  getDashboard = async (req, res, next) => {
    try {
      const userId = req.user.id;

      const { default: userRepository } =
        await import("../repositories/user.repository.js");
      const user = await userRepository.findById(userId);
      const role = user ? user.role : "player";
      const roleStatus = user?.roleUpgradeRequest?.status || "none";

      let dashboardData = {
        userRole: role,
        upgradeStatus: roleStatus,
        roleUpgradeRequest: user?.roleUpgradeRequest
      };

      if (role === "event_manager") {
        const tournaments = await Tournament.find({ organizer: userId }).sort({
          startDate: 1,
        });
        const currentlyHosting = tournaments.filter(
          (t) => t.status === "upcoming" || t.status === "ongoing",
        );
        const pendingRequests = await TournamentRequest.find({
          organizer: userId,
          status: "pending",
        }).sort({ createdAt: -1 });

        const hosted = tournaments.filter(
          (t) => t.status === "completed" || t.status === "cancelled",
        );

        dashboardData = {
          ...dashboardData,
          currentlyHosting,
          hosted,
          pendingRequests,
        };
      } else {
        // Fallback for team manager / player
        const teams = await Team.find({ captain: userId })
          .populate("tournament")
          .sort({ createdAt: -1 });

        const validTeams = teams.filter((team) => team.tournament);

        const registered = validTeams.filter(
          (team) =>
            team.tournament.status === "upcoming" ||
            team.tournament.status === "ongoing",
        );
        const played = validTeams.filter(
          (team) =>
            team.tournament.status === "completed" ||
            team.tournament.status === "cancelled",
        );

        dashboardData = {
          ...dashboardData,
          registered,
          played,
        };
      }

      return responseUtil.success(
        res,
        200,
        "Dashboard data retrieved successfully",
        dashboardData,
      );
    } catch (error) {
      next(error);
    }
  };

  // ─── OTP & Password Reset ────────────────────────────────────────────────────

  sendOtp = async (req, res, next) => {
    try {
      const { email } = req.body;
      if (!email) {
        const error = new Error("Email is required");
        error.statusCode = 400;
        throw error;
      }

      const result = await userService.sendOtp(email);
      return responseUtil.success(res, 200, result.message);
    } catch (error) {
      next(error);
    }
  };

  verifyOtp = async (req, res, next) => {
    try {
      const { email, otp } = req.body;
      if (!email || !otp) {
        const error = new Error("Email and OTP are required");
        error.statusCode = 400;
        throw error;
      }

      const result = await userService.verifyOtp(email, String(otp));
      return responseUtil.success(res, 200, result.message);
    } catch (error) {
      next(error);
    }
  };

  forgotPassword = async (req, res, next) => {
    try {
      const { email } = req.body;
      if (!email) {
        const error = new Error("Email is required");
        error.statusCode = 400;
        throw error;
      }

      const result = await userService.forgotPassword(email);
      return responseUtil.success(res, 200, result.message);
    } catch (error) {
      next(error);
    }
  };

  resetPassword = async (req, res, next) => {
    try {
      const { email, otp, newPassword } = req.body;
      if (!email || !otp || !newPassword) {
        const error = new Error("Email, OTP, and new password are required");
        error.statusCode = 400;
        throw error;
      }

      const result = await userService.resetPassword(email, String(otp), newPassword);
      return responseUtil.success(res, 200, result.message);
    } catch (error) {
      next(error);
    }
  };
}

export default new UserController();
