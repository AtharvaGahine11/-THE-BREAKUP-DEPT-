const { env } = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const createApp = require('./app');

async function startServer() {
  await connectDB(env.MONGODB_URI);
  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`Breakup Department API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
