import { Router } from "express";
import tournamentController from "../controllers/tournament.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = Router();

// GET /api/tournaments/upcoming — public
router.get("/upcoming", tournamentController.getUpcoming);

// GET /api/tournaments — public
router.get("/", tournamentController.getAll);

// GET /api/tournaments/:id — public
router.get("/:id", tournamentController.getById);

// POST /api/tournaments — authenticated (event manager)
router.post(
  "/",
  authMiddleware.protect,
  authMiddleware.restrictTo("event_manager", "admin"),
  tournamentController.createTournament,
);

// PUT /api/tournaments/:id — authenticated (event manager/organizer)
router.put(
  "/:id",
  authMiddleware.protect,
  authMiddleware.restrictTo("event_manager", "admin"),
  tournamentController.updateTournament,
);

// DELETE /api/tournaments/:id — authenticated (event manager/organizer)
router.delete(
  "/:id",
  authMiddleware.protect,
  tournamentController.deleteTournament,
);

export default router;
