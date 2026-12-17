const mongoose = require('mongoose');

const DEFAULT_LOCAL_MONGO_URI = 'mongodb://127.0.0.1:27017/astroverse';

let connectionPromise = null;
let listenersAttached = false;

/**
 * Resolves the active MongoDB URI.
 * Uses MONGO_URI (or MONGODB_URI) from env (supports Atlas cluster links and local URIs).
 * Falls back to local MongoDB only when unset or placeholder.
 */
const resolveMongoUri = () => {
  const configured = (process.env.MONGO_URI || '').trim();
  if (configured && configured !== 'your_mongodb_connection_string') {
    return configured;
  }
  const altConfigured = (process.env.MONGODB_URI || '').trim();
  if (altConfigured && altConfigured !== 'your_mongodb_connection_string') {
    return altConfigured;
  }
  return DEFAULT_LOCAL_MONGO_URI;
};

/**
 * Connect to MongoDB (local or MongoDB Atlas cluster).
 * Reuses active connection in serverless environments (e.g. Vercel).
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const mongoUri = resolveMongoUri();
  const isSrvCluster = mongoUri.startsWith('mongodb+srv://');
  const isLocal =
    mongoUri.includes('127.0.0.1') ||
    mongoUri.includes('localhost');

  if (!listenersAttached) {
    listenersAttached = true;
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB runtime error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      connectionPromise = null;
      console.warn('MongoDB disconnected.');
    });
  }

  connectionPromise = mongoose
    .connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    })
    .then((conn) => {
      const modeLabel = isSrvCluster
        ? 'MongoDB Atlas Cluster'
        : isLocal
        ? 'Local MongoDB'
        : 'Remote MongoDB';
      console.log(`${modeLabel} connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    })
    .catch((err) => {
      connectionPromise = null;
      throw err;
    });

  return connectionPromise;
};

module.exports = connectDB;
