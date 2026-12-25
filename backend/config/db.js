import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Persist bundled-server data here so students survive restarts.
const DATA_DIR = path.resolve(__dirname, '..', 'data');

const tryConnect = async (uri) => {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
};

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  // 1) Preferred: real MongoDB (Atlas) when a remote URI is configured and reachable.
  if (uri && !uri.includes('127.0.0.1') && !uri.includes('localhost')) {
    try {
      await tryConnect(uri);
      console.log('MongoDB connected:', mongoose.connection.name);
      return;
    } catch {
      console.warn('Configured MONGODB_URI unreachable, falling back to local server.');
    }
  }

  // 2) Local mongod on 127.0.0.1:27017 (e.g. installed MongoDB service).
  try {
    await tryConnect('mongodb://127.0.0.1:27017/student-management');
    console.log('MongoDB connected: local mongod');
    return;
  } catch {
    console.log('No local mongod on 27017.');
  }

  // 3) Fallback: bundled mongod via mongodb-memory-server, data kept in ./data.
  console.log('Starting bundled MongoDB (mongodb-memory-server)…');
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const mem = await MongoMemoryServer.create({
    instance: { dbName: 'student-management', dbPath: DATA_DIR, storageEngine: 'wiredTiger' }
  });
  await tryConnect(mem.getUri('student-management'));
  console.log('MongoDB connected: bundled server');
};

export default connectDB;
