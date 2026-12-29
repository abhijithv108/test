/**
 * Zod validation schemas for task CRUD, ID params, and list query parameters.
 */

const { z } = require('zod');
const { TASK_PRIORITIES, TASK_STATUSES } = require('../models/Task');

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

/**
 * Normalizes optional date inputs: empty string / null -> null; valid date string -> ISO Date.
 */
const dueDateSchema = z
  .union([z.string(), z.date(), z.null()])
  .optional()
  .transform((val, ctx) => {
    if (val === undefined) return undefined;
    if (val === null || (typeof val === 'string' && val.trim() === '')) return null;

    const parsed = val instanceof Date ? val : new Date(val);
    if (Number.isNaN(parsed.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Due date must be a valid date',
      });
      return z.NEVER;
    }
    return parsed;
  });

const taskIdParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid task ID format'),
});

const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Task title is required' })
    .trim()
    .min(1, 'Task title is required')
    .max(150, 'Task title cannot exceed 150 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional()
    .default(''),
  priority: z
    .enum(TASK_PRIORITIES, {
      errorMap: () => ({ message: 'Priority must be Low, Medium, or High' }),
    })
    .optional()
    .default('Medium'),
  status: z
    .enum(TASK_STATUSES, {
      errorMap: () => ({ message: 'Status must be Pending, In Progress, or Completed' }),
    })
    .optional()
    .default('Pending'),
  due_date: dueDateSchema,
});

const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Task title cannot be empty')
      .max(150, 'Task title cannot exceed 150 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .max(2000, 'Description cannot exceed 2000 characters')
      .optional(),
    priority: z
      .enum(TASK_PRIORITIES, {
        errorMap: () => ({ message: 'Priority must be Low, Medium, or High' }),
      })
      .optional(),
    status: z
      .enum(TASK_STATUSES, {
        errorMap: () => ({ message: 'Status must be Pending, In Progress, or Completed' }),
      })
      .optional(),
    due_date: dueDateSchema,
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'At least one field must be provided to update the task',
  });

const listTasksQuerySchema = z.object({
  search: z.string().trim().max(150).optional().default(''),
  status: z.enum(['All', ...TASK_STATUSES]).optional(),
  priority: z.enum(['All', ...TASK_PRIORITIES]).optional(),
  sortBy: z.enum(['createdAt', 'due_date']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

module.exports = {
  taskIdParamSchema,
  createTaskSchema,
  updateTaskSchema,
  listTasksQuerySchema,
};
