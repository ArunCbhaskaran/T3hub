import mongoose from "mongoose";

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Team name is required"],
      trim: true,
      maxlength: [50, "Team name cannot exceed 50 characters"],
    },
    tournament: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tournament",
      required: true,
    },
    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    players: [
      {
        inGameName: {
          type: String,
          required: [true, "In-game name is required"],
          trim: true,
        },
        inGameId: {
          type: String,
          required: [true, "In-game ID is required"],
          trim: true,
        },
        isSubstitute: {
          type: Boolean,
          default: false,
        },
      },
    ],
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    position: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Ensure a user can only register one team per tournament
teamSchema.index({ tournament: 1, captain: 1 }, { unique: true });

const Team = mongoose.model("Team", teamSchema);
export default Team;
