import "server-only";
import mongoose from "mongoose";

declare global {
  var mongooseConnection: Promise<typeof mongoose> | undefined;
}

export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;

  if (!uri?.trim()) {
    throw new Error("Set MONGODB_URI before connecting to MongoDB.");
  }

  // Share one connection attempt across concurrent requests and Next.js hot reloads.
  globalThis.mongooseConnection ??= mongoose.connect(uri).catch((error: unknown) => {
    // Clear failed attempts so the next request can retry.
    globalThis.mongooseConnection = undefined;
    throw error;
  });

  return globalThis.mongooseConnection;
}
