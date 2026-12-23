import { asyncHandler } from '../../utils/asyncHandler.js';
import * as s from '../../services/admin/referralRules.service.js';

export const get = asyncHandler(async (_q, res) => res.json(await s.getCurrent()));
export const preview = asyncHandler(async (req, res) => res.json(await s.preview(req.body)));
export const save = asyncHandler(async (req, res) => res.status(201).json(await s.save(req.user, req.body, req)));