/**
 * Seed script — inserts sample upcoming tournaments.
 * Run once:  node src/seed/tournaments.seed.js
 */
import "../config/env.js";
import mongoose from "mongoose";
import env from "../config/env.js";
import Tournament from "../models/tournament.model.js";

const tournaments = [
  {
    name: "T3Hub Open Season 1",
    game: "BGMI",
    description:
      "The inaugural open tournament for all team managers. Showcase your squad's dominance.",
    startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    registrationEndDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    rules: "Standard BGMI eSports rules apply.",
    discordLink: "https://discord.gg/t3hub",
    prizePool: 50000,
    maxTeams: 32,
    registeredTeams: 18,
    entryFee: 500,
    status: "upcoming",
    mode: "Squad",
    map: "Erangel",
  },
  {
    name: "Erangel Championship Cup",
    game: "BGMI",
    description:
      "A brutal Erangel-only tournament. Only the best squads survive.",
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
    registrationEndDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    rules: "Only Erangel map strategies allowed.",
    discordLink: "https://discord.gg/erangelcup",
    prizePool: 100000,
    maxTeams: 64,
    registeredTeams: 41,
    entryFee: 1000,
    status: "upcoming",
    mode: "Squad",
    map: "Erangel",
  },
  {
    name: "Solo Showdown #3",
    game: "BGMI",
    description:
      "No teams, no mercy. Prove you're the best solo player on the server.",
    startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days
    registrationEndDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    rules: "Solo players only.",
    discordLink: "https://discord.gg/soloshowdown",
    prizePool: 25000,
    maxTeams: 100,
    registeredTeams: 72,
    entryFee: 200,
    status: "upcoming",
    mode: "Solo",
    map: "Miramar",
  },
  {
    name: "Duo Delete Series",
    game: "BGMI",
    description: "Two players. One goal. Wipe every squad in your path.",
    startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
    registrationEndDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    rules: "Duo teams only.",
    discordLink: "https://discord.gg/duodelete",
    prizePool: 30000,
    maxTeams: 50,
    registeredTeams: 10,
    entryFee: 300,
    status: "upcoming",
    mode: "Duo",
    map: "Sanhok",
  },
  {
    name: "Grand Finale — Season Zero",
    game: "BGMI",
    description:
      "The biggest T3Hub event of the year. Invite-only. Champions only.",
    startDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days
    endDate: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000),
    registrationEndDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    rules: "Invite only tournament details in Discord.",
    discordLink: "https://discord.gg/grandfinale",
    prizePool: 500000,
    maxTeams: 16,
    registeredTeams: 16,
    entryFee: 0,
    status: "upcoming",
    mode: "Squad",
    map: "Vikendi",
  },
];

async function seed() {
  await mongoose.connect(env.MONGO_URI);
  await Tournament.deleteMany({});
  await Tournament.insertMany(tournaments);
  console.log(`✅ Seeded ${tournaments.length} tournaments`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
