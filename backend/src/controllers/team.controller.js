import Team from "../models/team.model.js";
import Tournament from "../models/tournament.model.js";

// Register a team for a tournament
export const registerTeam = async (req, res) => {
  try {
    const { name, players } = req.body;
    const tournamentId = req.params.tournamentId;
    const userId = req.user._id;

    // Check if tournament exists
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res
        .status(404)
        .json({ success: false, message: "Tournament not found" });
    }

    // Check if tournament is open for registration
    if (tournament.status !== "upcoming") {
      return res.status(400).json({
        success: false,
        message: "Tournament is not open for registration",
      });
    }
    if (new Date(tournament.registrationEndDate) < new Date()) {
      return res
        .status(400)
        .json({ success: false, message: "Registration deadline has passed" });
    }
    if (tournament.registeredTeams >= tournament.maxTeams) {
      return res
        .status(400)
        .json({ success: false, message: "Tournament is full" });
    }

    // Validate player count based on mode (assuming standard modes)
    const requiredPlayers =
      tournament.mode === "Squad" ? 4 : tournament.mode === "Duo" ? 2 : 1;
    const mainPlayersCount = players.filter((p) => !p.isSubstitute).length;
    const subPlayersCount = players.filter((p) => p.isSubstitute).length;

    if (mainPlayersCount !== requiredPlayers) {
      return res.status(400).json({
        success: false,
        message: `${tournament.mode} mode requires exactly ${requiredPlayers} main player(s)`,
      });
    }

    if (subPlayersCount > 2) {
      return res.status(400).json({
        success: false,
        message: `You can only register up to 2 substitute players`,
      });
    }

    // Check if user already registered a team for this tournament
    const existingTeam = await Team.findOne({
      tournament: tournamentId,
      captain: userId,
    });
    if (existingTeam) {
      return res.status(400).json({
        success: false,
        message: "You have already registered a team for this tournament",
      });
    }

    // Create the team
    const team = await Team.create({
      name,
      tournament: tournamentId,
      captain: userId,
      players,
    });

    // Increment registered teams count
    tournament.registeredTeams += 1;
    await tournament.save();

    res.status(201).json({
      success: true,
      message: "Team registered successfully",
      data: { team },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "You have already registered a team for this tournament.",
      });
    }

    console.error("Error registering team:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// Get teams for a specific tournament
export const getTournamentTeams = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const teams = await Team.find({ tournament: tournamentId })
      .populate("captain", "name username")
      .sort("-createdAt");

    res.status(200).json({
      success: true,
      data: { count: teams.length, teams },
    });
  } catch (error) {
    console.error("Error fetching teams:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
