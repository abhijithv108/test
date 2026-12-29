/**
 * Express application configuration.
 * Configures security headers, CORS, logging, Swagger UI, API routes, and error handlers.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');

const { getConfig } = require('./config/secrets');
const swaggerSpec = require('./config/swagger');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { AppError, notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Security HTTP headers (CSP disabled only if needed for Swagger UI inline assets).
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

// Dynamic CORS origin allowlist sourced from configuration.
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser requests (e.g., Postman, curl, health probes) without an Origin header.
      if (!origin) {
        return callback(null, true);
      }
      const { clientOrigins } = getConfig();
      if (clientOrigins.includes(origin) || clientOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new AppError('Origin is not allowed by CORS policy.', 403));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Request body parsing with safe payload limits.
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// HTTP request logging (avoid noisy logs in automated tests).
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Health check endpoint.
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Interactive Swagger API documentation.
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));

// API routes.
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 404 and centralized error handling (must be registered last).
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
