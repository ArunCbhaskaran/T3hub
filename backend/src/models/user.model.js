import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // ─── Basic Info ───────────────────────────────────────────────────────────
    username: {
      type: String,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [20, "Username must not exceed 20 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email"],
    },

    password: {
      type: String,
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
      // Only required for local accounts
      required: function () {
        return this.authProvider === "local";
      },
    },

    // ─── Auth Provider ────────────────────────────────────────────────────────
    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true, // allows multiple null values
    },

    // ─── Role ─────────────────────────────────────────────────────────────────
    role: {
      type: String,
      enum: {
        values: ["admin", "team_manager", "event_manager"],
        message: "Role must be one of: admin, team_manager, event_manager",
      },
      default: "team_manager",
    },

    // ─── Account Status ───────────────────────────────────────────────────────
    status: {
      type: String,
      enum: ["Active", "Suspended", "Blocked"],
      default: "Active",
    },

    // ─── Profile ──────────────────────────────────────────────────────────────
    fullName: {
      type: String,
      trim: true,
      maxlength: [60, "Full name must not exceed 60 characters"],
    },

    esportsName: {
      type: String,
      trim: true,
      maxlength: [100, "Esports name must not exceed 100 characters"],
    },

    avatar: { type: String, default: "" },

    hostedGame: {
      type: String,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      match: [/^\+?[0-9]{7,15}$/, "Please provide a valid phone number"],
    },

    // ─── BGMI Game Info ───────────────────────────────────────────────────────
    bgmiId: { type: String, trim: true, unique: true, sparse: true },
    bgmiUsername: { type: String, trim: true },
    tier: {
      type: String,
      enum: [
        "Bronze",
        "Silver",
        "Gold",
        "Platinum",
        "Diamond",
        "Ace",
        "Conqueror",
        "",
      ],
      default: "",
    },

    // ─── Account Status ───────────────────────────────────────────────────────
    isEmailVerified: { type: Boolean, default: false },

    // ─── Tokens (stored hashed, never plain) ──────────────────────────────────
    refreshToken: { type: String, select: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    passwordChangedAt: { type: Date },
    
    // ─── OTP for Email Verification and Password Reset ────────────────────────
    otp: { type: String, select: false },
    otpExpiry: { type: Date, select: false },

    // ─── Role Upgrade Request ──────────────────────────────────────────────────
    roleUpgradeRequest: {
      status: {
        type: String,
        enum: ["none", "pending", "approved", "rejected"],
        default: "none",
      },
      requestedAt: { type: Date },
      rejectionReason: { type: String, default: "" },
    },

    // ─── Soft Delete ──────────────────────────────────────────────────────────
    deletedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const User = mongoose.model("User", userSchema);

export default User;
