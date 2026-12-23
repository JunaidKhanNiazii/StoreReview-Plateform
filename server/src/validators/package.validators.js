import { z } from 'zod';

export const requestSchema = z.object({
  packageId: z.string().length(24),
  methodId: z.string().length(24),
  transactionId: z.string().trim().min(6, 'Transaction ID is too short').max(40),
  senderNumber: z.string().regex(/^03\d{9}$/, 'Sender number must be 03XXXXXXXXX'),
  screenshotUrl: z.string().url(),
});