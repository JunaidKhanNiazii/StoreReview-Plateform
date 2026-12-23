import { asyncHandler } from '../utils/asyncHandler.js';
import * as wallet from '../services/wallet.service.js';
import * as wd from '../services/withdrawal.service.js';

export const get = asyncHandler(async (req, res) => res.json(await wallet.getWallet(req.user)));
export const withdrawals = asyncHandler(async (req, res) => res.json(await wallet.listWithdrawals(req.user, req.query)));
export const transactions = asyncHandler(async (req, res) => res.json(await wallet.listTransactions(req.user, req.query)));
export const withdraw = asyncHandler(async (req, res) => {
  const w = await wd.createWithdrawal(req.user, req.body);
  res.status(201).json({ id: w.id, status: w.status });
});
export const status = asyncHandler(async (req, res) => res.json(await wd.getStatus(req.user, req.params.id)));
export const cancel = asyncHandler(async (req, res) => res.json(await wd.cancelWithdrawal(req.user, req.params.id)));