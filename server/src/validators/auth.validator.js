const { z } = require('zod');

const registerSchema = z.object({
  displayName: z
    .string({ required_error: 'Display name is required' })
    .trim()
    .min(2, 'Display name must be 2 to 30 characters')
    .max(30, 'Display name must be 2 to 30 characters'),
  email: z
    .string({ required_error: 'Enter a valid email address' })
    .trim()
    .toLowerCase()
    .email('Enter a valid email address')
    .max(254, 'Email must be at most 254 characters'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Password must be 8 to 72 characters with at least one letter and one number')
    .max(72, 'Password must be 8 to 72 characters with at least one letter and one number')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  guestToken: z.string().min(1).optional(),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Enter a valid email address' })
    .trim()
    .toLowerCase()
    .email('Enter a valid email address')
    .max(254),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required')
    .max(72),
});

module.exports = {
  registerSchema,
  loginSchema,
};
