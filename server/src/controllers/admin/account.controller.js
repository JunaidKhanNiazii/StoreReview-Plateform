import { asyncHandler } from '../../utils/asyncHandler.js';
import * as s from '../../services/admin/account.service.js';

export const get = asyncHandler(async (req, res) => res.json(await s.getAccount(req.user)));
export const update = asyncHandler(async (req, res) => res.json(await s.updateAccount(req.user, req.body, req)));
export const password = asyncHandler(async (req, res) =>
  res.json(await s.changePassword(req.user, req.sessionId, req.body, req)));
export const sessions = asyncHandler(async (req, res) => res.json(await s.getSessions(req.user, req.sessionId)));
export const logoutOthers = asyncHandler(async (req, res) =>
  res.json(await s.logoutOthers(req.user, req.sessionId, req)));
export const activity = asyncHandler(async (req, res) => res.json(await s.myActivity(req.user)));