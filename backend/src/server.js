
const app = require('./app');
const config = require('./config');
const healthRoute = require('./routes/health');

const server = app.listen(config.port, () => {
  console.log(
    `devops-nodejs-app listening on port ${config.port} (${config.nodeEnv})`
  );
});

const shutdown = (signal) => {
  console.log(`${signal} received, shutting down gracefully`);

  // Tell readiness checks that the app is shutting down
  healthRoute.setShuttingDown();

  // Stop accepting new connections and wait for ongoing requests
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
