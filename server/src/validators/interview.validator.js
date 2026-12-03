const { z } = require('zod');

const startInterviewSchema = z.object({
  mode: z.enum(['quick', 'full']),
});

const saveAnswerSchema = z.object({
  selectedKey: z.enum(['A', 'B', 'C', 'D', 'SKIP']),
});

const listInterviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

module.exports = {
  startInterviewSchema,
  saveAnswerSchema,
  listInterviewsQuerySchema,
};
