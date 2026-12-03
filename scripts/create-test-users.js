const path = require('path');
const bcrypt = require(require.resolve('bcryptjs', {
  paths: [path.resolve(__dirname, '../server/node_modules')],
}));
const { env } = require('../server/src/config/env');
const { connectDB, disconnectDB } = require('../server/src/config/db');
const User = require('../server/src/models/User');

async function createTestUsers() {
  const qaUserPassword = process.env.QA_USER_PASSWORD;
  const qaAdminPassword = process.env.QA_ADMIN_PASSWORD;

  if (!qaUserPassword || !qaAdminPassword) {
    throw new Error(
      'QA_USER_PASSWORD and QA_ADMIN_PASSWORD environment variables are required'
    );
  }

  await connectDB(env.MONGODB_URI);

  try {
    const userHash = await bcrypt.hash(qaUserPassword, 12);
    const adminHash = await bcrypt.hash(qaAdminPassword, 12);

    const accounts = [
      {
        displayName: 'QA User One',
        email: 'qa.user1@example.test',
        passwordHash: userHash,
        role: 'user',
      },
      {
        displayName: 'QA User Two',
        email: 'qa.user2@example.test',
        passwordHash: userHash,
        role: 'user',
      },
      {
        displayName: 'QA Admin',
        email: 'qa.admin@example.test',
        passwordHash: adminHash,
        role: 'admin',
      },
    ];

    for (const account of accounts) {
      await User.findOneAndUpdate(
        { email: account.email },
        {
          $set: {
            displayName: account.displayName,
            passwordHash: account.passwordHash,
            role: account.role,
            suspended: false,
          },
        },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log('Test users created/updated:', accounts.map((a) => a.email).join(', '));
  } finally {
    await disconnectDB();
  }
}

createTestUsers()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Failed to create test users:', err.message);
    process.exit(1);
  });
