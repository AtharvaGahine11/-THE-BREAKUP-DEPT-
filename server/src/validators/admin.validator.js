const { z } = require('zod');
const { DEPARTMENTS } = require('../config/constants');

const adminUsersQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(''),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
});

const updateRoleSchema = z.object({
  role: z.enum(['user', 'admin']),
});

const updateSuspendSchema = z.object({
  suspended: z.boolean(),
});

const adminQuestionsQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(''),
  department: z.enum(['', ...DEPARTMENTS]).optional().default(''),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
});

const weightInt = z.coerce.number().int().min(-3).max(3);

const questionOptionSchema = z.object({
  key: z.enum(['A', 'B', 'C', 'D']),
  label: z.string().trim().min(1).max(200),
  weights: z.object({
    communication: weightInt,
    loyalty: weightInt,
    effort: weightInt,
    drama: weightInt,
    commitment: weightInt,
  }),
});

const createQuestionSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}-\d{3}$/, 'Code must match format XXX-000'),
  department: z.enum(DEPARTMENTS),
  type: z.enum(['multiple_choice', 'scenario', 'this_or_that', 'hypothetical', 'personality']),
  prompt: z.string().trim().min(10).max(300),
  options: z.array(questionOptionSchema).min(2).max(4),
  skippable: z.boolean().default(true),
  order: z.coerce.number().int().min(1).max(999),
  inQuick: z.boolean().default(false),
  inFull: z.boolean().default(false),
});

const updateQuestionSchema = z.object({
  department: z.enum(DEPARTMENTS).optional(),
  type: z
    .enum(['multiple_choice', 'scenario', 'this_or_that', 'hypothetical', 'personality'])
    .optional(),
  prompt: z.string().trim().min(10).max(300).optional(),
  options: z.array(questionOptionSchema).min(2).max(4).optional(),
  skippable: z.boolean().optional(),
  order: z.coerce.number().int().min(1).max(999).optional(),
  inQuick: z.boolean().optional(),
  inFull: z.boolean().optional(),
});

const toggleActiveSchema = z.object({
  active: z.boolean(),
});

const classificationConditionSchema = z.object({
  field: z.enum(['communication', 'loyalty', 'effort', 'drama', 'commitment', 'overall']),
  op: z.enum(['gte', 'lte', 'gt', 'lt', 'eq']),
  value: z.coerce.number().min(0).max(100),
});

const classificationRuleSchema = z.object({
  code: z.string().trim().toUpperCase().min(2).max(60),
  label: z.string().trim().min(2).max(80),
  conditions: z.array(classificationConditionSchema).default([]),
});

const createClassificationSchema = z.object({
  label: z.string().trim().min(2).max(80).default('Official HR Classification Matrix'),
  rules: z.array(classificationRuleSchema).min(1).max(20),
});

const adminFlagsQuerySchema = z.object({
  status: z.enum(['open', 'resolved', 'dismissed', 'all']).default('open'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
});

const updateFlagStatusSchema = z.object({
  status: z.enum(['open', 'resolved', 'dismissed']),
});

const updateReportHiddenSchema = z.object({
  hidden: z.boolean(),
});

module.exports = {
  adminUsersQuerySchema,
  updateRoleSchema,
  updateSuspendSchema,
  adminQuestionsQuerySchema,
  createQuestionSchema,
  updateQuestionSchema,
  toggleActiveSchema,
  createClassificationSchema,
  adminFlagsQuerySchema,
  updateFlagStatusSchema,
  updateReportHiddenSchema,
};
