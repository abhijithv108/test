/**
 * MongoDB connection helper using Mongoose.
 * Ensures credentials inside the connection URI are never printed in logs.
 */

const mongoose = require('mongoose');

/**
 * Establishes a MongoDB connection.
 * @param {string} mongoUri - MongoDB connection URI
 * @returns {Promise<typeof mongoose>}
 */
async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error('Cannot connect to MongoDB: connection URI is missing.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', () => {
    console.error('[db] MongoDB runtime connection error encountered.');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected.');
  });

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.info(`[db] MongoDB connected (host: ${conn.connection.host}, db: ${conn.connection.name}).`);
    return conn;
  } catch (error) {
    // Strip any potential URI/credential fragments before rethrowing.
    const safeMessage = error.name ? `${error.name}: Failed to connect to MongoDB` : 'Failed to connect to MongoDB';
    throw new Error(safeMessage);
  }
}

/**
 * Gracefully closes the active MongoDB connection.
 */
async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.info('[db] MongoDB connection closed.');
  }
}

module.exports = {
  connectDB,
  disconnectDB,
};
