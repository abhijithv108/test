/**
 * Authentication controllers: register, login, and profile retrieval.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getConfig } = require('../config/secrets');
const { AppError } = require('../middleware/errorMiddleware');

/**
 * Signs a minimal JWT containing only the user's subject identifier.
 */
function signAuthToken(userId) {
  const { jwtSecret, jwtExpiresIn } = getConfig();
  return jwt.sign({ sub: userId }, jwtSecret, { expiresIn: jwtExpiresIn });
}

/**
 * POST /api/auth/register
 * Registers a new user, hashes the password via Mongoose hook, and returns a JWT + user.
 */
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('An account with this email address already exists.', 409));
    }

    const user = await User.create({ name, email, password });
    const token = signAuthToken(user._id.toString());

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        token,
        user: user.toJSON(),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticates credentials and returns a JWT + sanitized user object.
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      // Generic message prevents account enumeration.
      return next(new AppError('Invalid email or password.', 401));
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const token = signAuthToken(user._id.toString());

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: user.toJSON(),
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/profile
 * Returns the currently authenticated user (populated by authMiddleware).
 */
async function getProfile(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
}

module.exports = {
  register,
  login,
  getProfile,
};
