import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/user.routes.js";
import tournamentRoutes from "./routes/tournament.routes.js";
import teamRoutes from "./routes/team.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";
import sendEmail from "./utils/sendEmail.js";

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

// ─── Test Email Route ──────────────────────────────────────────────────────────
app.post("/api/test-email", async (req, res, next) => {
  try {
    const { to, subject, text } = req.body;
    if (!to || !subject || !text) {
      return res.status(400).json({ message: "Please provide to, subject, and text fields" });
    }
    await sendEmail(to, subject, text);
    res.status(200).json({ message: "Test email sent successfully" });
  } catch (error) {
    next(error);
  }
});

// ─── 404 + Global Error Handler ────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;
