const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/AuthController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * POST /api/auth/signup
 * Body: { name, email, password }
 */
router.post(
  '/signup',
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Name is required.')
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters.'),
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required.')
      .isEmail()
      .withMessage('Please enter a valid email address.')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('Password is required.')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long.'),
  ],
  authController.signup
);

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
router.post(
  '/login',
  [
    body('email')
      .trim()
      .notEmpty()
      .withMessage('Email is required.')
      .isEmail()
      .withMessage('Please enter a valid email address.')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('Password is required.'),
  ],
  authController.login
);

/**
 * GET /api/auth/me
 * Protected — requires Bearer token.
 */
router.get('/me', verifyToken, authController.getMe);

module.exports = router;
