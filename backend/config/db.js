const mongoose = require("mongoose");

// Reuse one connection across serverless invocations; fail fast instead of hanging.
let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .then((conn) => {
        console.log("Database Connected");
        return conn;
      })
      .catch((error) => {
        connectionPromise = null; // allow the next request to retry
        console.error("Database connection failed:", error.message);
        throw error;
      });
  }
  return connectionPromise;
};

module.exports = connectDB;
