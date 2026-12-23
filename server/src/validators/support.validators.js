import { z } from 'zod';

export const createSchema = z.object({
  category: z.enum(['Payment', 'Withdrawal', 'Task', 'Package', 'Other']),
  subject: z.string().trim().min(3).max(100),
  message: z.string().trim().min(20, 'Message must be at least 20 characters').max(1000),
  reference: z.string().trim().max(60).optional(),
  screenshot: z.string().url().nullable().optional(),
});

export const replySchema = z.object({
  message: z.string().trim().min(1).max(1000),
  screenshot: z.string().url().nullable().optional(),
});