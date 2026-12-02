
const express = require('express');
const { checkConnection } = require('../db');

const router = express.Router();

let shuttingDown = false;

// Liveness: Is the application process responding?
router.get('/health/live', (req, res) => {
  res.status(200).json({
    status: 'alive',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Readiness: Is the application ready to receive traffic?
router.get('/health/ready', async (req, res) => {
  if (shuttingDown) {
    return res.status(503).json({
      status: 'not_ready',
      reason: 'shutting_down',
    });
  }

  try {
    const dbOk = await checkConnection();

    if (!dbOk) {
      return res.status(503).json({
        status: 'not_ready',
        db: 'disconnected',
      });
    }

    return res.status(200).json({
      status: 'ready',
      db: 'connected',
    });
  } catch (error) {
    return res.status(503).json({
      status: 'not_ready',
      db: 'error',
    });
  }
});

// Existing endpoint: keep backward compatibility
router.get('/health', async (req, res) => {
  try {
    const dbOk = await checkConnection();
    const status = dbOk ? 'ok' : 'degraded';
    const code = dbOk ? 200 : 503;

    return res.status(code).json({
      status,
      uptimeSeconds: Math.floor(process.uptime()),
      db: dbOk ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(503).json({
      status: 'degraded',
      db: 'error',
      timestamp: new Date().toISOString(),
    });
  }
});

router.setShuttingDown = () => {
  shuttingDown = true;
};

module.exports = router;