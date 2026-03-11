import Tournament from "../models/tournament.model.js";

class TournamentRepository {
  /** Upcoming tournaments sorted by soonest start date. */
  findUpcoming(limit = 10, game = null) {
    const query = { status: "upcoming" };
    if (game && game !== "All") query.game = game;
    return Tournament.find(query).sort({ startDate: 1 }).limit(limit).lean();
  }

  /** All tournaments (admin use). */
  findAll() {
    return Tournament.find().sort({ createdAt: -1 }).lean();
  }

  findById(id) {
    return Tournament.findById(id).lean();
  }

  create(data) {
    return Tournament.create(data);
  }

  update(id, data) {
    // Return the updated document directly
    return Tournament.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }).lean();
  }
}

export default new TournamentRepository();
