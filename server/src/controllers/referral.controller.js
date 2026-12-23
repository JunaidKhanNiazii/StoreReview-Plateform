import { asyncHandler } from '../utils/asyncHandler.js';
import { getTeam } from '../services/referral.service.js';
export const team = asyncHandler(async (req, res) => res.json(await getTeam(req.user)));