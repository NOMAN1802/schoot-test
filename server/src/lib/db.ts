import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectToDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(env.MONGO_URI, {
    dbName: new URL(env.MONGO_URI).pathname.replace(/^\//, '') || undefined,
  } as any);
}

