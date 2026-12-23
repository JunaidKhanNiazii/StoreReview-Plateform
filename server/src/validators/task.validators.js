import { z } from 'zod';

export const progressSchema = z.object({
  kind: z.enum(['image', 'video']),
  visibleSeconds: z.number().min(0).max(100000).optional(),
  watchedSeconds: z.number().min(0).max(100000).optional(),
  ended: z.boolean().optional(),
});
export const completeSchema = z.object({
  step: z.enum(['image_viewed', 'video_watched', 'link_opened']),
});
export const submitSchema = z.object({
  rating: z.number().int().min(1).max(5),
  reviewText: z.string().max(500).optional(),
});