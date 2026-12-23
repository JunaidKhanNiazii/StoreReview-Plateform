import { asyncHandler } from '../../utils/asyncHandler.js';
import * as s from '../../services/admin/bonus.service.js';

export const list = asyncHandler(async (req, res) => res.json(await s.list(req.query)));
export const get = asyncHandler(async (req, res) => res.json(await s.get(req.params.id)));
export const create = asyncHandler(async (req, res) => res.status(201).json(await s.create(req.body, req)));
export const update = asyncHandler(async (req, res) => res.json(await s.update(req.params.id, req.body, req)));
export const duplicate = asyncHandler(async (req, res) => res.status(201).json(await s.duplicate(req.params.id, req)));
export const status = asyncHandler(async (req, res) => res.json(await s.setStatus(req.params.id, req.body.status, req)));
export const grants = asyncHandler(async (req, res) => res.json(await s.grants(req.params.id)));
export const revoke = asyncHandler(async (req, res) =>
  res.json(await s.revoke(req.user, req.params.id, req.params.grantId, req.body.reason, req)));