const { validationResult } = require('express-validator');
const userService = require('../services/UserService');

/**
 * AuthController — HTTP Request Handler Layer.
 * Handles incoming auth requests, validates input, delegates to UserService,
 * and formats HTTP responses.
 */
class AuthController {
  /**
   * POST /api/auth/signup
   * Register a new user account.
   */
  async signup(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed.',
          errors: errors.array().map((e) => e.msg),
        });
      }

      const { name, email, password } = req.body;
      const result = await userService.register(name, email, password);

      return res.status(201).json({
        success: true,
        message: 'Account created successfully.',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/auth/login
   * Authenticate user and return JWT token.
   */
  async login(req, res, next) {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed.',
          errors: errors.array().map((e) => e.msg),
        });
      }

      const { email, password } = req.body;
      const result = await userService.login(email, password);

      return res.status(200).json({
        success: true,
        message: 'Login successful.',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/auth/me
   * Get current authenticated user's profile.
   * Requires a valid JWT token (handled by verifyToken middleware).
   */
  async getMe(req, res, next) {
    try {
      const user = await userService.getUserById(req.user.id);

      return res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
