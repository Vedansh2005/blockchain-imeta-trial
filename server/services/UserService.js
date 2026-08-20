const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/UserRepository');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = 12;

/**
 * UserService — Business Logic Layer.
 * Handles user registration, authentication, and profile retrieval.
 * Delegates data access to UserRepository.
 */
class UserService {
  /**
   * Register a new user account.
   * @param {string} name
   * @param {string} email
   * @param {string} password - Plain-text password (will be hashed).
   * @returns {Promise<{user: Object, token: string}>}
   * @throws {AppError} If email is already registered.
   */
  async register(name, email, password) {
    // Check if email already exists
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new AppError('An account with this email already exists.', 409);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user in database
    const user = await userRepository.create(name, email, passwordHash);

    // Generate JWT token
    const token = this._generateToken(user);

    return { user: user.toJSON(), token };
  }

  /**
   * Authenticate a user with email and password.
   * @param {string} email
   * @param {string} password - Plain-text password to verify.
   * @returns {Promise<{user: Object, token: string}>}
   * @throws {AppError} If credentials are invalid.
   */
  async login(email, password) {
    // Find user by email
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    // Compare password with stored hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password.', 401);
    }

    // Generate JWT token
    const token = this._generateToken(user);

    return { user: user.toJSON(), token };
  }

  /**
   * Retrieve a user by their ID.
   * @param {number} id
   * @returns {Promise<Object>}
   * @throws {AppError} If user not found.
   */
  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    return user.toJSON();
  }

  /**
   * Generate a signed JWT token for a user.
   * @param {import('../models/User')} user
   * @returns {string}
   * @private
   */
  _generateToken(user) {
    return jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
  }
}

module.exports = new UserService();
