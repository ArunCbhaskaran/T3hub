import mongoose from "mongoose";

const tournamentRequestSchema = new mongoose.Schema(
  {
    tournamentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
      // required only for 'edit' action
    },
    action: {
      type: String,
      enum: ["create", "edit"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    data: {
      type: Object,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const TournamentRequest = mongoose.model("TournamentRequest", tournamentRequestSchema);
export default TournamentRequest;
