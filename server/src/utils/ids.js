const crypto = require('crypto');

const ALPHANUM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function generateGuestToken() {
  return crypto.randomBytes(32).toString('hex');
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function generateReportCode(date = new Date()) {
  const bytes = crypto.randomBytes(4);
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += ALPHANUM[bytes[i] % ALPHANUM.length];
  }
  const year = date.getUTCFullYear();
  return `BD-${suffix}-${year}`;
}

module.exports = {
  generateGuestToken,
  hashToken,
  generateReportCode,
};
