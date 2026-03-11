import tournamentService from "../services/tournament.service.js";
import responseUtil from "../utils/response.js";

class TournamentController {
  /** GET /api/tournaments/upcoming */
  getUpcoming = async (req, res, next) => {
    try {
      const { game } = req.query;
      const tournaments = await tournamentService.getUpcoming(game);
      return responseUtil.success(res, 200, "Upcoming tournaments fetched", {
        tournaments,
      });
    } catch (error) {
      next(error);
    }
  };

  /** GET /api/tournaments */
  getAll = async (req, res, next) => {
    try {
      const tournaments = await tournamentService.getAll();
      return responseUtil.success(res, 200, "Tournaments fetched", {
        tournaments,
      });
    } catch (error) {
      next(error);
    }
  };

  /** GET /api/tournaments/:id */
  getById = async (req, res, next) => {
    try {
      const tournament = await tournamentService.getById(req.params.id);
      return responseUtil.success(res, 200, "Tournament fetched", {
        tournament,
      });
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/tournaments */
  createTournament = async (req, res, next) => {
    try {
      const tournamentData = req.body;

      // Ensure organizer is set if available via req.user
      if (req.user && req.user._id) {
        tournamentData.organizer = req.user._id;
      }

      const request = await tournamentService.createTournamentRequest(tournamentData);
      return responseUtil.success(res, 201, "Tournament creation request submitted for admin approval", {
        request,
      });
    } catch (error) {
      next(error);
    }
  };

  /** PUT /api/tournaments/:id */
  updateTournament = async (req, res, next) => {
    try {
      const tournamentId = req.params.id;
      const tournamentData = req.body;
      const currUserId = req.user._id;

      const request = await tournamentService.updateTournamentRequest(
        tournamentId,
        tournamentData,
        currUserId,
      );

      return responseUtil.success(res, 200, "Tournament edit request submitted for admin approval", {
        request,
      });
    } catch (error) {
      next(error);
    }
  };
  /** DELETE /api/tournaments/:id */
  deleteTournament = async (req, res, next) => {
    try {
      const tournamentId = req.params.id;
      const currUserId = req.user._id;

      const tournament = await tournamentService.deleteTournament(
        tournamentId,
        currUserId,
      );

      return responseUtil.success(
        res,
        200,
        "Tournament cancelled successfully",
        {
          tournament,
        },
      );
    } catch (error) {
      next(error);
    }
  };
}

export default new TournamentController();
