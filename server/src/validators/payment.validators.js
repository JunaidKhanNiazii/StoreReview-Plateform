import { z } from 'zod';

export const accountSchema = z.object({
  methodId: z.string().length(24),
  accountTitle: z.string().trim().min(3).max(50),
  accountNumber: z.string().regex(/^03\d{9}$/, 'Account number must be 03XXXXXXXXX'),
  isDefault: z.boolean().optional(),
});