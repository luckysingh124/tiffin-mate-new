// Runs a real mongod on localhost:27017 with data kept in .data/db, so no Docker or MongoDB install is needed.
import { mkdirSync } from 'node:fs';
import { MongoMemoryServer } from 'mongodb-memory-server';
const dbPath = '.data/db';
mkdirSync(dbPath, { recursive: true });
const server = await MongoMemoryServer.create({ instance: { port: 27017, dbPath, storageEngine: 'wiredTiger' } });
console.log(`MongoDB ready at ${server.getUri()} (data in ${dbPath}). Ctrl+C to stop.`);
const stop = async () => {
  await server.stop({ doCleanup: false });
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
