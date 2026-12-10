import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let memoryServer = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const configuredUri = process.env.MONGODB_URI?.trim();

  if (configuredUri) {
    await mongoose.connect(configuredUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[LEDGERLY DB] Connected to MongoDB at ${configuredUri}`);
    return mongoose.connection;
  }

  // Use MongoMemoryServer when no external MONGODB_URI is provided.
  // In test mode, keep it purely in-memory; in dev/app mode, persist data on disk.
  const isTest = process.env.NODE_ENV === 'test';
  let opts = {};

  if (!isTest) {
    const dbPath = path.resolve(__dirname, '../../.mongodb-data');
    fs.mkdirSync(dbPath, { recursive: true });
    opts = {
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
        launchTimeout: 30000,
      },
    };
  }

  memoryServer = await MongoMemoryServer.create(opts);
  const uri = memoryServer.getUri('ledgerly');

  await mongoose.connect(uri);
  console.log(
    `[LEDGERLY DB] Connected to ${isTest ? 'in-memory' : 'persistent embedded'} MongoDB`
  );
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
