const { z } = require('zod');

const createFlagSchema = z.object({
  reason: z.enum(['harassment', 'personal_info', 'spam', 'other']),
  note: z.string().trim().max(300, 'Flag note cannot exceed 300 characters').optional().default(''),
});

const hallOfFameQuerySchema = z.object({
  sort: z.enum(['votes', 'recent']).default('votes'),
  period: z.enum(['week', 'all']).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

const leaderboardQuerySchema = z.object({
  category: z
    .enum(['top_voted', 'most_dramatic', 'most_overthinking', 'most_improved'])
    .default('top_voted'),
  period: z.enum(['week', 'all']).default('all'),
});

module.exports = {
  createFlagSchema,
  hallOfFameQuerySchema,
  leaderboardQuerySchema,
};
