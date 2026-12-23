import { asyncHandler } from '../utils/asyncHandler.js';
import { listForUser } from '../services/bonus.service.js';
export const list = asyncHandler(async (req, res) => res.json(await listForUser(req.user)));