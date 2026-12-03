const { getDbStatus } = require('../config/db');

function getHealth(req, res) {
  const db = getDbStatus();
  if (!db.connected) {
    return res.status(503).json({
      success: false,
      data: {
        status: 'degraded',
        db: db.state,
      },
      error: {
        code: 'DB_UNAVAILABLE',
        message: 'Database connection is not ready',
        details: null,
      },
    });
  }

  return res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      db: 'connected',
    },
    error: null,
  });
}

module.exports = {
  getHealth,
};
