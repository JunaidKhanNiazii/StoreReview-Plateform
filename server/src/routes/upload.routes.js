import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { imageUpload } from '../middleware/upload.js';
import { strictLimiter } from '../middleware/rateLimit.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { uploadImage } from '../services/upload.service.js';

const r = Router();
r.post('/', requireAuth, strictLimiter, imageUpload, asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('Image file is required', 'FILE_REQUIRED');
  res.status(201).json(await uploadImage(req.file.buffer));
}));
export default r;