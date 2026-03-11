import mongoose from "mongoose";

const tournamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Tournament name is required"],
      trim: true,
      maxlength: [80, "Name must not exceed 80 characters"],
    },

    game: {
      type: String,
      default: "BGMI",
      trim: true,
    },

    description: { type: String, trim: true, maxlength: 500 },

    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },

    endDate: {
      type: Date,
      validate: {
        validator: function (value) {
          // If no endDate is provided, it's valid (it's optional)
          if (!value) return true;
          // If startDate is not present, skip validation here
          if (!this.startDate) return true;

          const start = new Date(this.startDate);
          const end = new Date(value);
          const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;
          return end.getTime() - start.getTime() >= sevenDaysInMs;
        },
        message: "End date must be at least 7 days after the start date",
      },
    },

    prizePool: {
      type: Number,
      default: 0,
    },

    maxTeams: {
      type: Number,
      required: [true, "Max teams is required"],
      min: 2,
    },

    registeredTeams: { type: Number, default: 0 },

    entryFee: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed", "cancelled"],
      default: "upcoming",
    },

    mode: {
      type: String,
      enum: ["Squad", "Duo", "Solo"],
      default: "Squad",
    },

    map: {
      type: String,
      default: "Erangel",
    },

    banner: { type: String, default: "" },
    logo:   { type: String, default: "" },

    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    registrationEndDate: {
      type: Date,
      required: [true, "Registration end date is required"],
    },

    rules: {
      type: String,
      trim: true,
      maxlength: [2000, "Rules must not exceed 2000 characters"],
    },

    discordLink: {
      type: String,
      trim: true,
      match: [
        /^(https?:\/\/)?(www\.)?(discord\.(gg|io|me|li)|discordapp\.com\/invite)\/.+[a-zA-Z0-9]$/,
        "Please enter a valid Discord invite link",
      ],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const Tournament = mongoose.model("Tournament", tournamentSchema);
export default Tournament;
