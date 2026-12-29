const { MongoMemoryServer } = require('mongodb-memory-server');

async function startMongo() {
  if (process.env.MONGO_URI) {
    return { uri: process.env.MONGO_URI, stop: async () => {} };
  }
  const mongod = await MongoMemoryServer.create({
    instance: { launchTimeout: 120000 },
  });
  return {
    uri: mongod.getUri(),
    stop: async () => {
      await mongod.stop();
    },
  };
}

module.exports = { startMongo };
