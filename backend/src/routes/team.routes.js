import express from "express";
import {
  registerTeam,
  getTournamentTeams,
} from "../controllers/team.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router({ mergeParams: true });

// Routes for a specific tournament's teams
// E.g., /api/tournaments/:tournamentId/teams
router
  .route("/")
  .post(authMiddleware.protect, registerTeam)
  .get(getTournamentTeams);

export default router;
