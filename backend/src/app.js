import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/user.routes.js";
import tournamentRoutes from "./routes/tournament.routes.js";
import teamRoutes from "./routes/team.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";

const app = express();

// ─── CORS ──────────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  }),
);

// ─── Body Parsers ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// ─── Cookie Parser ─────────────────────────────────────────────────────────────
app.use(cookieParser());

// ─── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth", userRoutes);
app.use("/api/tournaments", tournamentRoutes);
app.use("/api/tournaments/:tournamentId/teams", teamRoutes);
app.use("/api/admin", adminRoutes);

// ─── 404 + Global Error Handler ────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;
