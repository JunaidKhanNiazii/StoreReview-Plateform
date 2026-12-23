import { asyncHandler } from '../utils/asyncHandler.js';
import * as svc from '../services/package.service.js';

export const list = asyncHandler(async (req, res) => res.json(await svc.listForUser(req.user)));
export const get = asyncHandler(async (req, res) => res.json(await svc.getOne(req.user, req.params.id)));
export const createRequest = asyncHandler(async (req, res) => {
  const r = await svc.createRequest(req.user, req.body);
  res.status(201).json({ id: r.id, status: r.status });
});
export const getRequest = asyncHandler(async (req, res) => res.json(await svc.getRequest(req.user, req.params.id)));
export const cancelRequest = asyncHandler(async (req, res) => res.json(await svc.cancelRequest(req.user, req.params.id)));