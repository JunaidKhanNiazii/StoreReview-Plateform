import { asyncHandler } from '../../utils/asyncHandler.js';
import * as svc from '../../services/admin/transaction.service.js';

export const list = asyncHandler(async (req, res) => res.json(await svc.list(req.query)));
export const detail = asyncHandler(async (req, res) => res.json(await svc.detail(req.params.id)));
export const reverse = asyncHandler(async (req, res) =>
  res.status(201).json(await svc.reverse(req.user, req.params.id, req.body.reason, req)));