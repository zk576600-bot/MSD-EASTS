const mongoose = require('mongoose');

let cached = global.__mongooseCache;
if (!cached) {
  cached = global.__mongooseCache = { conn: null, promise: null };
}

async function connectDB({ exitOnError = true } = {}) {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not set in environment variables');
    }
    if (!cached.promise) {
      cached.promise = mongoose.connect(process.env.MONGO_URI).then((m) => {
        console.log('MongoDB connected');
        return m;
      });
    }
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    console.error('MongoDB connection error:', err.message);
    if (exitOnError) {
      process.exit(1);
    }
    throw err;
  }
}

module.exports = connectDB;
