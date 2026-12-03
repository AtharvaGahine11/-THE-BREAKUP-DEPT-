const { z } = require('zod');

const updateProfileSchema = z
  .object({
    displayName: z.string().trim().min(2).max(30).optional(),
    visibilityDefault: z.enum(['private', 'public_anonymous']).optional(),
    prefs: z
      .object({
        soundEnabled: z.boolean().optional(),
        reducedMotion: z.boolean().optional(),
      })
      .optional(),
  })
  .refine(
    (data) =>
      data.displayName !== undefined ||
      data.visibilityDefault !== undefined ||
      data.prefs !== undefined,
    { message: 'At least one profile or preference field must be provided' }
  );

const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Current password is required'),
  confirmation: z.literal('DELETE', {
    errorMap: () => ({ message: 'Type DELETE to confirm account deletion' }),
  }),
});

module.exports = {
  updateProfileSchema,
  deleteAccountSchema,
};
