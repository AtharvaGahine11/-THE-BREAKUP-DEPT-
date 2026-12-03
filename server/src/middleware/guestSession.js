const { hashToken } = require('../utils/ids');

function guestSession(req, _res, next) {
  const rawToken = req.headers['x-guest-token'];
  if (typeof rawToken === 'string' && rawToken.trim().length > 0) {
    req.guestTokenHash = hashToken(rawToken.trim());
  } else {
    req.guestTokenHash = null;
  }
  next();
}

module.exports = guestSession;
