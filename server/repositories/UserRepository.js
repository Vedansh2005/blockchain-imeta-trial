const database = require('../config/database');
const User = require('../models/User');

/**
 * UserRepository — Data Access Layer.
 * Encapsulates all database queries related to the users table.
 * Uses parameterized queries to prevent SQL injection.
 */
class UserRepository {
  /**
   * Insert a new user into the database.
   * @param {string} name
   * @param {string} email
   * @param {string} passwordHash - Already hashed password.
   * @returns {Promise<User>}
   */
  async create(name, email, passwordHash) {
    const query = `
      INSERT INTO users (name, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const result = await database.query(query, [name, email, passwordHash]);
    return User.fromRow(result.rows[0]);
  }

  /**
   * Find a user by their email address.
   * @param {string} email
   * @returns {Promise<User|null>}
   */
  async findByEmail(email) {
    const query = `SELECT * FROM users WHERE email = $1;`;
    const result = await database.query(query, [email]);

    if (result.rows.length === 0) {
      return null;
    }
    return User.fromRow(result.rows[0]);
  }

  /**
   * Find a user by their unique ID.
   * @param {number} id
   * @returns {Promise<User|null>}
   */
  async findById(id) {
    const query = `SELECT * FROM users WHERE id = $1;`;
    const result = await database.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }
    return User.fromRow(result.rows[0]);
  }
}

module.exports = new UserRepository();
