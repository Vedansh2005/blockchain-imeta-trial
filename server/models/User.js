/**
 * User Model — Represents a user entity in the application.
 * Encapsulates user data and provides serialization methods.
 */
class User {
  /**
   * @param {number} id
   * @param {string} name
   * @param {string} email
   * @param {string} passwordHash
   * @param {Date} createdAt
   */
  constructor(id, name, email, passwordHash, createdAt) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.createdAt = createdAt;
  }

  /**
   * Factory method — Constructs a User instance from a raw database row.
   * @param {Object} row - Database row object.
   * @returns {User}
   */
  static fromRow(row) {
    return new User(
      row.id,
      row.name,
      row.email,
      row.password_hash,
      row.created_at
    );
  }

  /**
   * Serializes user data for API responses (excludes sensitive fields).
   * @returns {Object}
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      createdAt: this.createdAt,
    };
  }
}

module.exports = User;
