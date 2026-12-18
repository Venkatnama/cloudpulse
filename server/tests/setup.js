import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, beforeEach } from "vitest";
import Incident from "../src/models/Incident.js";

const ip = "127.0.0.1";
const dbName = "cloudpulse_test";
let server;
let ownsConnection = false;

function checkConnection() {
  const db = Incident.db;
  assert.equal(db.readyState, 1);
  assert.equal(db.host, ip);
  assert.equal(db.port, server.instanceInfo.port);
  assert.equal(db.name, dbName);
}

async function cleanup() {
  try {
    if (ownsConnection) await mongoose.connection.close();
  } finally {
    ownsConnection = false;
    await server?.stop();
    server = undefined;
  }
}

beforeAll(async () => {
  assert.ok(mongoose.connections.every((db) => db.readyState === 0));
  server = new MongoMemoryServer({ instance: { ip, dbName } });
  try {
    await server.start();
    const uri = server.getUri(dbName);
    assert.equal(uri, `mongodb://${ip}:${server.instanceInfo.port}/${dbName}`);
    assert.equal(mongoose.connection.readyState, 0);
    ownsConnection = true;
    await mongoose.connect(uri, { directConnection: true });
    checkConnection();
    await Incident.init();
  } catch (error) {
    await cleanup();
    throw error;
  }
});

beforeEach(async () => {
  checkConnection();
  await Incident.deleteMany({});
});

afterAll(cleanup);
