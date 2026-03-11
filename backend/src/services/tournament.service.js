import tournamentRepository from "../repositories/tournament.repository.js";
import TournamentRequest from "../models/tournamentRequest.model.js";

class TournamentService {
  async getUpcoming(game = null) {
    return tournamentRepository.findUpcoming(12, game);
  }

  async getAll() {
    return tournamentRepository.findAll();
  }

  async getById(id) {
    const tournament = await tournamentRepository.findById(id);
    if (!tournament) {
      const error = new Error("Tournament not found");
      error.statusCode = 404;
      throw error;
    }
    return tournament;
  }

  async createTournamentRequest(tournamentData) {
    if (!tournamentData.banner) {
      const error = new Error("Hero background image (banner) is required");
      error.statusCode = 400;
      throw error;
    }

    const { organizer } = tournamentData;

    const request = new TournamentRequest({
      action: "create",
      organizer,
      data: tournamentData,
    });
    return request.save();
  }

  async updateTournamentRequest(id, tournamentData, currUserId) {
    // We already fetch it so we know it exists
    const tournament = await this.getById(id);

    if (tournament.status === "cancelled") {
      const error = new Error("Cannot edit a cancelled tournament");
      error.statusCode = 400;
      throw error;
    }

    // Optional: add authorization layer here (e.g., checking if user is the organizer)
    if (
      tournament.organizer &&
      tournament.organizer.toString() !== currUserId.toString()
    ) {
      const error = new Error("You are not authorized to edit this tournament");
      error.statusCode = 403;
      throw error;
    }

    const request = new TournamentRequest({
      tournamentId: id,
      action: "edit",
      organizer: currUserId,
      data: tournamentData,
    });
    return request.save();
  }

  async deleteTournament(id, currUserId) {
    const tournament = await this.getById(id);

    if (
      tournament.organizer &&
      tournament.organizer.toString() !== currUserId.toString()
    ) {
      const error = new Error(
        "You are not authorized to delete this tournament",
      );
      error.statusCode = 403;
      throw error;
    }

    // Soft delete by updating status to "cancelled"
    return tournamentRepository.update(id, { status: "cancelled" });
  }
}

export default new TournamentService();
