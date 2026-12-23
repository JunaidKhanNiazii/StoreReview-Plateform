import { asyncHandler } from '../utils/asyncHandler.js';
import * as s from '../services/support.service.js';

export const settings = asyncHandler(async (_req, res) => res.json(await s.getSettings()));
export const list = asyncHandler(async (req, res) => res.json(await s.list(req.user)));
export const create = asyncHandler(async (req, res) => res.status(201).json(await s.create(req.user, req.body)));
export const get = asyncHandler(async (req, res) => res.json(await s.get(req.user, req.params.id)));
export const reply = asyncHandler(async (req, res) => res.json(await s.reply(req.user, req.params.id, req.body)));
export const close = asyncHandler(async (req, res) => res.json(await s.close(req.user, req.params.id)));