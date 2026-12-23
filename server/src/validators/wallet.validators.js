import { z } from 'zod';

export const withdrawSchema = z.object({
  amount: z.number().int().positive(),
  accountId: z.string().length(24),
});

export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(['pending', 'completed', 'rejected']).optional(),
  type: z.string().optional(),
  direction: z.enum(['credit', 'debit']).optional(),
});