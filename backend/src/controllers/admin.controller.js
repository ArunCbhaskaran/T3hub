import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import Tournament from "../models/tournament.model.js";
import TournamentRequest from "../models/tournamentRequest.model.js";
import responseUtil from "../utils/response.js";
import { uploadImage } from "../utils/cloudinary.js";

class AdminController {
  // ─── User Management ────────────────────────────────────────────────────────

  getAllUsers = async (req, res, next) => {
    try {
      const { role, status, search, page = 1, limit = 10 } = req.query;
      const query = { deletedAt: null };

      if (role) query.role = role;
      if (status) query.status = status;
      if (search) {
        query.$or = [
          { username: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ];
      }

      const skip = (page - 1) * limit;
      const users = await User.find(query)
        .select("-password -refreshToken")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

      const total = await User.countDocuments(query);

      return responseUtil.success(res, 200, "Users retrieved successfully", {
        users,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  updateUser = async (req, res, next) => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const user = await User.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      }).select("-password");

      if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
      }

      return responseUtil.success(res, 200, "User updated successfully", { user });
    } catch (error) {
      next(error);
    }
  };

  deleteUser = async (req, res, next) => {
    try {
      const { id } = req.params;
      const user = await User.findByIdAndUpdate(id, { deletedAt: new Date() });

      if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
      }

      return responseUtil.success(res, 200, "User deleted successfully");
    } catch (error) {
      next(error);
    }
  };

  suspendUser = async (req, res, next) => {
    try {
      const { id } = req.params;
      const user = await User.findByIdAndUpdate(
        id,
        { status: "Suspended" },
        { new: true },
      );

      if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
      }

      return responseUtil.success(res, 200, "User suspended successfully", { user });
    } catch (error) {
      next(error);
    }
  };

  blockUser = async (req, res, next) => {
    try {
      const { id } = req.params;
      const user = await User.findByIdAndUpdate(
        id,
        { status: "Blocked" },
        { new: true },
      );

      if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
      }

      return responseUtil.success(res, 200, "User blocked successfully", { user });
    } catch (error) {
      next(error);
    }
  };

  reactivateUser = async (req, res, next) => {
    try {
      const { id } = req.params;
      const user = await User.findByIdAndUpdate(
        id,
        { status: "Active" },
        { new: true },
      );

      if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
      }

      return responseUtil.success(res, 200, "User reactivated successfully", { user });
    } catch (error) {
      next(error);
    }
  };

  // ─── Post Management ────────────────────────────────────────────────────────

  getAllPosts = async (req, res, next) => {
    try {
      const { search, author, page = 1, limit = 10 } = req.query;
      const query = { status: "Active" };

      if (author) query.author = author;
      if (search) {
        query.title = { $regex: search, $options: "i" };
      }

      const skip = (page - 1) * limit;
      const posts = await Post.find(query)
        .populate("author", "username email avatar")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

      const total = await Post.countDocuments(query);

      return responseUtil.success(res, 200, "Posts retrieved successfully", {
        posts,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  deletePost = async (req, res, next) => {
    try {
      const { id } = req.params;
      const post = await Post.findByIdAndUpdate(id, { status: "Removed" });

      if (!post) {
        const error = new Error("Post not found");
        error.statusCode = 404;
        throw error;
      }

      return responseUtil.success(res, 200, "Post deleted successfully");
    } catch (error) {
      next(error);
    }
  };

  // ─── Tournament Management ──────────────────────────────────────────────────

  getAllTournaments = async (req, res, next) => {
    try {
      const { search, status, game, page = 1, limit = 10 } = req.query;
      const query = {};

      if (status) query.status = status;
      if (game) query.game = game;
      if (search) {
        query.name = { $regex: search, $options: "i" };
      }

      const skip = (page - 1) * limit;
      const tournaments = await Tournament.find(query)
        .populate("organizer", "username email avatar")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

      const total = await Tournament.countDocuments(query);

      return responseUtil.success(res, 200, "Tournaments retrieved successfully", {
        tournaments,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  deleteTournament = async (req, res, next) => {
    try {
      const { id } = req.params;
      const tournament = await Tournament.findByIdAndUpdate(
        id, 
        { status: "cancelled" },
        { new: true }
      );

      if (!tournament) {
        const error = new Error("Tournament not found");
        error.statusCode = 404;
        throw error;
      }

      return responseUtil.success(res, 200, "Tournament cancelled successfully", { tournament });
    } catch (error) {
      next(error);
    }
  };

  // ─── Tournament Requests Management ──────────────────────────────────────────

  getTournamentRequests = async (req, res, next) => {
    try {
      const { status, page = 1, limit = 10 } = req.query;
      const query = {};
      
      if (status) query.status = status;

      const skip = (page - 1) * limit;
      const requests = await TournamentRequest.find(query)
        .populate("organizer", "username email avatar")
        .populate("tournamentId", "name game")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

      const total = await TournamentRequest.countDocuments(query);

      return responseUtil.success(res, 200, "Tournament requests retrieved", {
        requests,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  approveTournamentRequest = async (req, res, next) => {
    try {
      const { id } = req.params;
      const request = await TournamentRequest.findById(id);

      if (!request) {
        const error = new Error("Request not found");
        error.statusCode = 404;
        throw error;
      }

      if (request.status !== "pending") {
        const error = new Error("Request is already processed");
        error.statusCode = 400;
        throw error;
      }

      const tournamentData = { ...request.data };

      // Process image uploads if base64 logic is used
      if (tournamentData.logo && tournamentData.logo.startsWith("data:image")) {
        tournamentData.logo = await uploadImage(tournamentData.logo, "t3hub/tournaments/logos");
      }
      if (tournamentData.banner && tournamentData.banner.startsWith("data:image")) {
        tournamentData.banner = await uploadImage(tournamentData.banner, "t3hub/tournaments/banners");
      }

      if (request.action === "create") {
        await Tournament.create({ ...tournamentData, organizer: request.organizer });
      } else if (request.action === "edit") {
        if (!request.tournamentId) {
            const error = new Error("Tournament ID is missing for edit request");
            error.statusCode = 400;
            throw error;
        }
        await Tournament.findByIdAndUpdate(request.tournamentId, tournamentData, { new: true });
      }

      request.status = "approved";
      await request.save();

      return responseUtil.success(res, 200, "Tournament request approved successfully");
    } catch (error) {
      next(error);
    }
  };

  rejectTournamentRequest = async (req, res, next) => {
    try {
      const { id } = req.params;
      const request = await TournamentRequest.findById(id);

      if (!request) {
        const error = new Error("Request not found");
        error.statusCode = 404;
        throw error;
      }

      if (request.status !== "pending") {
        const error = new Error("Request is already processed");
        error.statusCode = 400;
        throw error;
      }

      request.status = "rejected";
      await request.save();

      return responseUtil.success(res, 200, "Tournament request rejected successfully");
    } catch (error) {
      next(error);
    }
  };

  // ─── Role Upgrade Requests Management ───────────────────────────────────────

  getRoleUpgradeRequests = async (req, res, next) => {
    try {
      const { status = "pending", page = 1, limit = 10 } = req.query;
      const query = { 
        "roleUpgradeRequest.status": status,
        deletedAt: null 
      };

      const skip = (page - 1) * limit;
      const users = await User.find(query)
        .select("-password -refreshToken")
        .sort({ "roleUpgradeRequest.requestedAt": -1 })
        .skip(skip)
        .limit(Number(limit));

      const total = await User.countDocuments(query);

      return responseUtil.success(res, 200, "Role upgrade requests retrieved", {
        requests: users,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  handleRoleUpgrade = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { action, rejectionReason } = req.body;

      const { default: userService } = await import("../services/user.service.js");
      const result = await userService.handleRoleUpgrade(id, { action, rejectionReason });

      return responseUtil.success(res, 200, `Role upgrade ${action}ed successfully`, {
        user: result.user
      });
    } catch (error) {
      next(error);
    }
  };

  // ─── Dashboard Stats ────────────────────────────────────────────────────────

  getDashboardStats = async (req, res, next) => {
    try {
      const totalUsers = await User.countDocuments({ deletedAt: null });
      const activeUsers = await User.countDocuments({ status: "Active", deletedAt: null });
      const suspendedUsers = await User.countDocuments({ status: "Suspended", deletedAt: null });
      const totalPosts = await Post.countDocuments({ status: "Active" });
      const totalTournaments = await Tournament.countDocuments({});
      const activeTournaments = await Tournament.countDocuments({ status: { $in: ["upcoming", "ongoing"] } });
      
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const newUsersToday = await User.countDocuments({
        createdAt: { $gte: startOfToday },
        deletedAt: null
      });

      return responseUtil.success(res, 200, "Stats retrieved successfully", {
        totalUsers,
        activeUsers,
        suspendedUsers,
        totalPosts,
        totalTournaments,
        activeTournaments,
        newUsersToday
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AdminController();
