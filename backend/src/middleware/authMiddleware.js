/**
 * Reusable JWT authentication middleware.
 * Validates the Bearer token, loads the user (excluding password), and attaches req.user.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getConfig } = require('../config/secrets');
const { AppError } = require('./errorMiddleware');

async function authMiddleware(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please provide a Bearer token.', 401));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError('Authentication token is missing.', 401));
    }

    const { jwtSecret } = getConfig();
    if (!jwtSecret) {
      return next(new AppError('Authentication service is misconfigured.', 500));
    }

    const decoded = jwt.verify(token, jwtSecret);
    if (!decoded?.sub) {
      return next(new AppError('Invalid authentication token payload.', 401));
    }

    const user = await User.findById(decoded.sub).select('-password');
    if (!user) {
      return next(new AppError('User associated with this token no longer exists.', 401));
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = authMiddleware;
