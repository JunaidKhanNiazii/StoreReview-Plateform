import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().trim().min(3).max(50).optional(),
  phone: z.string().regex(/^03\d{9}$/, 'Phone must be 03XXXXXXXXX').optional().or(z.literal('')),
  avatar: z.string().url().nullable().optional(),
  pushEnabled: z.boolean().optional(),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).regex(/[A-Za-z]/, 'Must include a letter').regex(/\d/, 'Must include a number'),
});

export const notificationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  filter: z.enum(['all', 'unread', 'payments', 'bonuses', 'referrals', 'support']).default('all'),
});