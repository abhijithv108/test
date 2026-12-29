/**
 * Centralized error classes and Express error handling middleware.
 * Ensures stack traces, passwords, JWTs, and DB credentials are never leaked to clients.
 */

const { ZodError } = require('zod');

/**
 * Operational HTTP error with explicit status code and optional field-level errors.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 404 handler for unmatched routes.
 */
function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Central Express error-handling middleware (4-arg signature).
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.isOperational ? err.message : 'An unexpected server error occurred.';
  let errors = err.errors || null;

  // Zod validation errors
  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    errors = err.issues.map((issue) => ({
      field: issue.path.join('.') || 'request',
      message: issue.message,
    }));
  }
  // Mongoose invalid ObjectId / cast error
  else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier provided for field "${err.path}".`;
    errors = null;
  }
  // Mongoose schema validation error
  else if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }
  // MongoDB duplicate key error (e.g., unique email constraint)
  else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'resource';
    message = `A record with this ${duplicateField} already exists.`;
    errors = null;
  }
  // JWT errors
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
    errors = null;
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired. Please log in again.';
    errors = null;
  }
  // Malformed JSON request body
  else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON payload.';
    errors = null;
  }

  // Log only unexpected server errors safely (never dump req.body, headers, or secrets).
  if (statusCode >= 500) {
    console.error(`[error] ${err.name || 'Error'}: ${err.message}`);
  }

  const responseBody = {
    success: false,
    message,
  };

  if (errors && errors.length > 0) {
    responseBody.errors = errors;
  }

  return res.status(statusCode).json(responseBody);
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
