const path = require('path');
const dotenv = require('dotenv');
const { z } = require('zod');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z
    .string({ required_error: 'MONGODB_URI is required' })
    .min(1, 'MONGODB_URI cannot be empty'),
  JWT_SECRET: z
    .string({ required_error: 'JWT_SECRET is required' })
    .min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().min(1).default('1h'),
  CLIENT_ORIGIN: z
    .string({ required_error: 'CLIENT_ORIGIN is required' })
    .url('CLIENT_ORIGIN must be a valid URL'),
  TEST_MODE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((val) => val === 'true'),
  GUEST_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(24),
});

function validateEnv(rawEnv = process.env) {
  const result = envSchema.safeParse(rawEnv);
  if (!result.success) {
    const missingOrInvalid = result.error.issues.map((issue) => {
      const field = issue.path.join('.') || 'ENV';
      return `${field}: ${issue.message}`;
    });
    throw new Error(
      `Environment validation failed:\n - ${missingOrInvalid.join('\n - ')}`
    );
  }
  return result.data;
}

const env = validateEnv();

module.exports = { env, validateEnv };
