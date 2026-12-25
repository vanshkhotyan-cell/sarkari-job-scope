const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sarkari_job_scope';
  const useMemoryFallback = process.env.USE_MEMORY_DB_FALLBACK === 'true';

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 4000,
    });
    console.log(`MongoDB connected: ${mongoUri}`);
    return mongoose.connection;
  } catch (err) {
    if (!useMemoryFallback) {
      throw err;
    }

    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      console.warn(
        `Local MongoDB not reachable (${err.message}). Starting in-memory MongoDB fallback...`
      );
      memoryServer = await MongoMemoryServer.create();
      const memUri = memoryServer.getUri();
      await mongoose.connect(memUri);
      console.log(`In-memory MongoDB started at ${memUri}`);
      return mongoose.connection;
    } catch (memErr) {
      throw new Error(
        `Could not connect to MongoDB at ${mongoUri}. Ensure MongoDB is running or configure a MongoDB Atlas URI in backend/.env. (${err.message})`
      );
    }
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
