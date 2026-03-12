import { Router } from "express";
import adminController from "../controllers/admin.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = Router();

// All routes here require admin role
router.use(authMiddleware.protect, authMiddleware.restrictTo("admin"));

// User management
router.get("/users", adminController.getAllUsers);
router.patch("/users/:id", adminController.updateUser);
router.delete("/users/:id", adminController.deleteUser);
router.patch("/users/:id/suspend", adminController.suspendUser);
router.patch("/users/:id/block", adminController.blockUser);
router.patch("/users/:id/reactivate", adminController.reactivateUser);

// Post management
router.get("/posts", adminController.getAllPosts);
router.delete("/posts/:id", adminController.deletePost);

// Tournament management
router.get("/tournaments", adminController.getAllTournaments);
router.delete("/tournaments/:id", adminController.deleteTournament);

// Role upgrade requests management
router.get("/role-upgrade-requests", adminController.getRoleUpgradeRequests);
router.post("/role-upgrade-requests/:id/handle", adminController.handleRoleUpgrade);

// Tournament requests management
router.get("/tournament-requests", adminController.getTournamentRequests);
router.put("/tournament-requests/:id/approve", adminController.approveTournamentRequest);
router.put("/tournament-requests/:id/reject", adminController.rejectTournamentRequest);

// Stats
router.get("/stats", adminController.getDashboardStats);

export default router;
