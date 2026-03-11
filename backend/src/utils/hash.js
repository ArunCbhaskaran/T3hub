import bcrypt from "bcryptjs";

class HashUtil {
  /**
   * Hash a plain-text string.
   * @param {string} plain - The value to hash
   * @param {number} rounds - Salt rounds (default 12)
   */
  async hash(plain, rounds = 12) {
    return bcrypt.hash(plain, rounds);
  }

  /**
   * Compare a plain-text value against a bcrypt hash.
   * @param {string} plain
   * @param {string} hashed
   */
  async compare(plain, hashed) {
    return bcrypt.compare(plain, hashed);
  }
}

export default new HashUtil();
