const { z } = require('zod');

const updateVisibilitySchema = z.object({
  visibility: z.enum(['private', 'public_anonymous']),
});

const listReportsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

module.exports = {
  updateVisibilitySchema,
  listReportsQuerySchema,
};
