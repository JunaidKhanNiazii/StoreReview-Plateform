import { asyncHandler } from '../utils/asyncHandler.js';
import * as auth from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  res.status(201).json(await auth.register(req.body, req));
});
export const login = asyncHandler(async (req, res) => {
  res.json(await auth.login(req.body, req));
});
export const refresh = asyncHandler(async (req, res) => {
  res.json(await auth.refresh(req.body.refreshToken));
});
export const logout = asyncHandler(async (req, res) => {
  if (req.body.refreshToken) await auth.logout(req.body.refreshToken);
  res.json({ success: true });
});
export const me = asyncHandler(async (req, res) => {
  res.json(req.user.toJSON());
});
export const sendVerification = asyncHandler(async (req, res) => {
  res.json(await auth.sendVerification(req.user));
});
export const verifyEmail = asyncHandler(async (req, res) => {
  res.json(await auth.verifyEmail(req.user, req.body.code));
});
export const forgotPassword = asyncHandler(async (req, res) => {
  res.json(await auth.forgotPassword(req.body.email));
});
export const resetPassword = asyncHandler(async (req, res) => {
  res.json(await auth.resetPassword(req.body));
});