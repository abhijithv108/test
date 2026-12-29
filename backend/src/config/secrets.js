/**
 * Centralized configuration and secrets loader.
 *
 * - Local development (default): reads from process.env (populated by .env via dotenv).
 * - Production / GCP mode (USE_GCP_SECRETS=true): fetches MONGO_URI and JWT_SECRET
 *   from Google Cloud Secret Manager using GCP_PROJECT_ID and Application Default
 *   Credentials (GOOGLE_APPLICATION_CREDENTIALS or Workload Identity / attached IAM SA).
 *
 * Required IAM role on the runtime service account:
 *   roles/secretmanager.secretAccessor
 */

const dotenv = require('dotenv');

// Load local .env file if present (existing process.env values take precedence).
dotenv.config();

let cachedConfig = null;

/**
 * Fetches the latest version of a secret from GCP Secret Manager.
 * @param {object} client - SecretManagerServiceClient instance
 * @param {string} projectId - GCP project ID
 * @param {string} secretName - Secret ID in Secret Manager
 * @returns {Promise<string>} Secret payload string
 */
async function accessGcpSecret(client, projectId, secretName) {
  const name = `projects/${projectId}/secrets/${secretName}/versions/latest`;
  const [version] = await client.accessSecretVersion({ name });
  const payload = version?.payload?.data?.toString('utf8');

  if (!payload || !payload.trim()) {
    throw new Error(`Secret "${secretName}" returned an empty payload from GCP Secret Manager.`);
  }

  return payload.trim();
}

/**
 * Default allowed CORS origins (explicit allowlist — never wildcard with credentials).
 * Additional production origins can be supplied via CLIENT_URL or CLIENT_ORIGIN.
 */
const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'https://taskflow-app-mnw1.onrender.com',
];

/**
 * Builds a normalized, deduplicated CORS origin allowlist from CLIENT_URL / CLIENT_ORIGIN
 * merged with DEFAULT_ALLOWED_ORIGINS.
 */
function buildClientOrigins() {
  const raw = [process.env.CLIENT_URL, process.env.CLIENT_ORIGIN]
    .filter(Boolean)
    .join(',');

  const parsed = raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return Array.from(new Set([...parsed, ...DEFAULT_ALLOWED_ORIGINS]));
}

/**
 * Loads application configuration and secrets once at startup.
 * Never logs raw secret values.
 * @returns {Promise<object>} Loaded runtime configuration
 */
async function loadSecrets() {
  if (cachedConfig) {
    return cachedConfig;
  }

  const nodeEnv = process.env.NODE_ENV || 'development';
  const useGcpSecrets = String(process.env.USE_GCP_SECRETS).toLowerCase() === 'true';

  let mongoUri = process.env.MONGO_URI || '';
  let jwtSecret = process.env.JWT_SECRET || '';
  let secretSource = 'env';

  if (useGcpSecrets) {
    const projectId = process.env.GCP_PROJECT_ID;
    if (!projectId) {
      throw new Error(
        'USE_GCP_SECRETS is true, but GCP_PROJECT_ID is missing. Set GCP_PROJECT_ID in your environment.'
      );
    }

    const mongoSecretName = process.env.GCP_MONGO_URI_SECRET || 'task-manager-mongo-uri';
    const jwtSecretName = process.env.GCP_JWT_SECRET_NAME || 'task-manager-jwt-secret';

    try {
      // Lazy-load the SDK so local runs without GCP credentials have zero overhead.
      const { SecretManagerServiceClient } = require('@google-cloud/secret-manager');
      const client = new SecretManagerServiceClient();

      [mongoUri, jwtSecret] = await Promise.all([
        accessGcpSecret(client, projectId, mongoSecretName),
        accessGcpSecret(client, projectId, jwtSecretName),
      ]);
      secretSource = 'gcp-secret-manager';
    } catch (error) {
      // Fallback policy:
      // In development, fall back to .env values if explicitly provided so local engineers
      // aren't blocked when offline. In production, fail fast to prevent running with stale
      // or insecure fallback credentials.
      if (nodeEnv !== 'production' && process.env.MONGO_URI && process.env.JWT_SECRET) {
        console.warn(
          '[secrets] Failed to load secrets from GCP Secret Manager; falling back to local .env (non-production only).'
        );
        mongoUri = process.env.MONGO_URI;
        jwtSecret = process.env.JWT_SECRET;
        secretSource = 'env-fallback';
      } else {
        throw new Error(
          `Failed to retrieve required secrets from GCP Secret Manager: ${error.message}`
        );
      }
    }
  }

  if (!mongoUri) {
    throw new Error('Missing required configuration: MONGO_URI. Copy .env.example to .env and configure it.');
  }
  if (!jwtSecret) {
    throw new Error('Missing required configuration: JWT_SECRET. Copy .env.example to .env and configure it.');
  }
  if (jwtSecret.length < 16 && nodeEnv === 'production') {
    throw new Error('JWT_SECRET must be at least 16 characters long in production.');
  }

  const clientOrigins = buildClientOrigins();

  cachedConfig = {
    nodeEnv,
    port: Number(process.env.PORT) || 5000,
    clientOrigins,
    mongoUri,
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    useGcpSecrets,
    secretSource,
  };

  console.info(`[secrets] Configuration loaded (source: ${secretSource}, env: ${nodeEnv}).`);
  return cachedConfig;
}

/**
 * Returns the loaded configuration synchronously (must call loadSecrets() first at startup).
 * Also allows lazy env initialization for isolated route/unit tests.
 * @returns {object}
 */
function getConfig() {
  if (cachedConfig) {
    return cachedConfig;
  }

  // Safe fallback for direct imports (e.g., tests) without calling server.js
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port: Number(process.env.PORT) || 5000,
    clientOrigins: buildClientOrigins(),
    mongoUri: process.env.MONGO_URI || '',
    jwtSecret: process.env.JWT_SECRET || '',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    useGcpSecrets: String(process.env.USE_GCP_SECRETS).toLowerCase() === 'true',
    secretSource: 'env',
  };
}

/**
 * Resets cached config (useful in automated tests).
 */
function resetConfigCache() {
  cachedConfig = null;
}

module.exports = {
  loadSecrets,
  getConfig,
  resetConfigCache,
};
