/**
 * Backend server entry point.
 * Loads secrets (local .env or GCP Secret Manager), connects to MongoDB,
 * and starts the HTTP server with graceful shutdown handling.
 */

const { loadSecrets } = require('./src/config/secrets');
const { connectDB, disconnectDB } = require('./src/config/db');
const app = require('./src/app');

let server = null;

async function startServer() {
  try {
    const config = await loadSecrets();
    await connectDB(config.mongoUri);

    server = app.listen(config.port, () => {
      console.info(`[server] API running on http://localhost:${config.port}`);
      console.info(`[server] Swagger docs available at http://localhost:${config.port}/api-docs`);
    });
  } catch (error) {
    console.error(`[server] Startup failed: ${error.message}`);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.info(`[server] Received ${signal}. Shutting down gracefully...`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error(`[server] Error during shutdown: ${error.message}`);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  const message = reason instanceof Error ? reason.message : 'Unhandled promise rejection';
  console.error(`[server] Unhandled Rejection: ${message}`);
  shutdown('unhandledRejection');
});

process.on('uncaughtException', (error) => {
  console.error(`[server] Uncaught Exception: ${error.message}`);
  process.exit(1);
});

startServer();
