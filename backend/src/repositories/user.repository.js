import User from "../models/user.model.js";

class UserRepository {
  // ─── Read ──────────────────────────────────────────────────────────────────

  findByEmail(email) {
    return User.findOne({ email });
  }

  findByEmailWithPassword(email) {
    return User.findOne({ email }).select("+password");
  }

  findByEmailWithOtp(email) {
    return User.findOne({ email }).select("+otp +otpExpiry");
  }

  findById(id) {
    return User.findById(id);
  }

  findByIdWithToken(id) {
    return User.findById(id).select("+refreshToken");
  }

  /** Find user by their Google ID. */
  findByGoogleId(googleId) {
    return User.findOne({ googleId });
  }

  // ─── Write ─────────────────────────────────────────────────────────────────

  create(data) {
    return User.create(data);
  }

  update(id, data) {
    return User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  saveRefreshToken(userId, hashedToken) {
    return User.findByIdAndUpdate(
      userId,
      { refreshToken: hashedToken },
      { returnDocument: 'after' },
    );
  }

  clearRefreshToken(userId) {
    return User.findByIdAndUpdate(
      userId,
      { refreshToken: null },
      { returnDocument: 'after' },
    );
  }

  updateOtp(userId, otp, otpExpiry) {
    return User.findByIdAndUpdate(
      userId,
      { otp, otpExpiry },
      { returnDocument: 'after' }
    );
  }

  markEmailVerified(userId) {
    return User.findByIdAndUpdate(
      userId,
      { isEmailVerified: true, otp: null, otpExpiry: null },
      { returnDocument: 'after' }
    );
  }

  updatePasswordAndClearOtp(userId, hashedPassword) {
    return User.findByIdAndUpdate(
      userId,
      { password: hashedPassword, otp: null, otpExpiry: null },
      { returnDocument: 'after' }
    );
  }

  updateRole(userId, newRole, profileData = {}) {
    return User.findByIdAndUpdate(
      userId,
      { role: newRole, ...profileData },
      { returnDocument: 'after', runValidators: true },
    );
  }

  /**
   * Find-or-create a user coming from Google OAuth.
   * Search priority: googleId → email (account merging).
   */
  async findOrCreateGoogleUser({ googleId, email, fullName, avatar }) {
    // 1. Already linked via googleId
    let user = await User.findOne({ googleId });
    if (user) return { user, isNew: false };

    // 2. Same email exists → link Google to this existing account
    user = await User.findOne({ email });
    if (user) {
      user.googleId = googleId;
      user.authProvider = "google";
      if (!user.avatar && avatar) user.avatar = avatar;
      if (!user.fullName && fullName) user.fullName = fullName;
      await user.save();
      return { user, isNew: false };
    }

    // 3. Brand new user — auto-generate a username from email prefix
    const baseUsername = email
      .split("@")[0]
      .replace(/[^a-zA-Z0-9_]/g, "_")
      .slice(0, 16);
    let username = baseUsername;
    let suffix = 1;
    while (await User.findOne({ username })) {
      username = `${baseUsername}${suffix++}`;
    }

    user = await User.create({
      googleId,
      email,
      fullName: fullName || "",
      avatar: avatar || "",
      username,
      role: "team_manager",
      authProvider: "google",
      isEmailVerified: true, // Google already verified it
    });

    return { user, isNew: true };
  }
}

export default new UserRepository();
