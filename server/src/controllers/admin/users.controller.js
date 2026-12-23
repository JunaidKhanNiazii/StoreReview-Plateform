import { asyncHandler } from '../../utils/asyncHandler.js';
import * as svc from '../../services/admin/user.service.js';

export const list = asyncHandler(async (req, res) => res.json(await svc.list(req.query)));
export const detail = asyncHandler(async (req, res) => res.json(await svc.detail(req.params.id)));
export const block = asyncHandler(async (req, res) => res.json(await svc.block(req.user, req.params.id, req.body.reason, req)));
export const unblock = asyncHandler(async (req, res) => res.json(await svc.unblock(req.user, req.params.id, req)));
export const verifyEmail = asyncHandler(async (req, res) => res.json(await svc.verifyEmail(req.user, req.params.id, req)));
export const resetPassword = asyncHandler(async (req, res) => res.json(await svc.resetPassword(req.user, req.params.id, req)));
export const adjust = asyncHandler(async (req, res) => res.json(await svc.adjust(req.user, req.params.id, req.body, req)));