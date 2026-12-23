import { z } from 'zod';

const email = z.string().trim().toLowerCase().email();
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Za-z]/, 'Password must include a letter')
  .regex(/\d/, 'Password must include a number');

export const registerSchema = z.object({
  name: z.string().trim().min(3).max(50),
  email,
  phone: z.string().trim().regex(/^03\d{9}$/, 'Phone must be 03XXXXXXXXX').optional().or(z.literal('')),
  password,
  referralCode: z.string().trim().toUpperCase().max(20).optional().or(z.literal('')),
});

export const loginSchema = z.object({ email, password: z.string().min(1) });
export const emailOnlySchema = z.object({ email });
export const verifyEmailSchema = z.object({ code: z.string().regex(/^\d{6}$/, 'Enter the 6 digit code') });
export const resetPasswordSchema = z.object({ token: z.string().min(10), password });
export const refreshSchema = z.object({ refreshToken: z.string().min(10).optional() });