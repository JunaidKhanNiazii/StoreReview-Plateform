import bcrypt from 'bcryptjs';
import { User, UserPackage, AdminSession, Wallet, Withdrawal, TaskSubmission, Referral } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { generateTempPassword } from '../../utils/generateCode.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { adjustBalance as ledgerAdjust, ledgerCheck, walletSummary } from '../ledger.service.js';
import { notify } from '../notification.service.js';
import { logAudit } from '../audit.service.js';

const findUser = async (id) => {
  const u = await User.findById(id);
  if (!u) throw ApiError.notFound('User not found', 'USER_NOT_FOUND');
  return u;
};
const guardAdmin = (u) => {
  if (u.role === 'admin') throw ApiError.forbidden('Admin accounts cannot be changed here', 'FORBIDDEN');
};

export async function list({ search, tab, page, limit }) {
  const q = {};
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    q.$or = [{ name: rx }, { email: rx }, { phone: rx }, { referralCode: rx }];
  }
  if (tab === 'active') q.status = 'active';
  if (tab === 'blocked') q.status = 'blocked';
  if (tab === 'unverified') q.emailVerified = false;
  if (tab === 'active_package') {
    q._id = { $in: await UserPackage.distinct('user', { status: 'active', expiryDate: { $gt: new Date() } }) };
  }
  if (tab === 'expired_package') {
    const active = await UserPackage.distinct('user', { status: 'active', expiryDate: { $gt: new Date() } });
    const ever = await UserPackage.distinct('user');
    q._id = { $in: ever.filter((id) => !active.some((a) => String(a) === String(id))) };
  }

  const [users, total, all, blocked, unverified] = await Promise.all([
    User.find(q).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(q),
    User.countDocuments(),
    User.countDocuments({ status: 'blocked' }),
    User.countDocuments({ emailVerified: false }),
  ]);
  const wallets = await Wallet.find({ user: { $in: users.map((u) => u._id) } });
  const bal = new Map(wallets.map((w) => [String(w.user), w.balance]));
  return {
    rows: users.map((u) => ({ ...u.toJSON(), balance: bal.get(String(u._id)) ?? 0 })),
    total, page, pageCount: Math.ceil(total / limit),
    counts: { all, active: all - blocked, blocked, unverified },
  };
}

export async function detail(id) {
  const u = await findUser(id);
  const [summary, check, pkg, referrals, pendingSubs, wds] = await Promise.all([
    walletSummary(u._id), ledgerCheck(u._id),
    UserPackage.findOne({ user: u._id, status: 'active' }),
    Referral.countDocuments({ referrer: u._id }),
    TaskSubmission.countDocuments({ user: u._id, status: 'pending' }),
    Withdrawal.countDocuments({ user: u._id, status: 'pending' }),
  ]);
  return { user: u.toJSON(), wallet: summary, ledgerCheck: check, activePackage: pkg, referralsCount: referrals,
    pendingSubmissions: pendingSubs, pendingWithdrawals: wds };
}

export async function block(admin, id, reason, req) {
  const u = await findUser(id); guardAdmin(u);
  if (u.status === 'blocked') throw ApiError.conflict('Already blocked', 'ALREADY_PROCESSED');
  u.status = 'blocked'; u.blockReason = reason; await u.save();
  await AdminSession.updateMany({ user: u._id }, { revoked: true });
  await logAudit({ req, action: 'Blocked user', actionType: 'update', entityType: 'user', entityId: u._id,
    entityLabel: u.email, summary: reason, before: { status: 'active' }, after: { status: 'blocked' } });
  return u.toJSON();
}

export async function unblock(admin, id, req) {
  const u = await findUser(id);
  if (u.status !== 'blocked') throw ApiError.conflict('User is not blocked', 'ALREADY_PROCESSED');
  u.status = 'active'; u.blockReason = ''; await u.save();
  await logAudit({ req, action: 'Unblocked user', actionType: 'update', entityType: 'user', entityId: u._id,
    entityLabel: u.email, before: { status: 'blocked' }, after: { status: 'active' } });
  return u.toJSON();
}

export async function verifyEmail(admin, id, req) {
  const u = await findUser(id);
  u.emailVerified = true; await u.save();
  const { onEmailVerified } = await import('../referral.service.js');
  await onEmailVerified(u);
  await logAudit({ req, action: 'Verified email manually', actionType: 'update', entityType: 'user',
    entityId: u._id, entityLabel: u.email, after: { emailVerified: true } });
  return u.toJSON();
}

export async function resetPassword(admin, id, req) {
  const u = await findUser(id); guardAdmin(u);
  const temp = generateTempPassword();
  u.passwordHash = await bcrypt.hash(temp, 12); await u.save();
  await AdminSession.updateMany({ user: u._id }, { revoked: true });
  // Password ki value audit mein nahi jati
  await logAudit({ req, action: 'Reset user password', actionType: 'update', entityType: 'user',
    entityId: u._id, entityLabel: u.email, summary: 'Temporary password generated' });
  return { tempPassword: temp }; // sirf ek baar
}

export async function adjust(admin, id, { direction, amount, reason }, req) {
  const u = await findUser(id); guardAdmin(u);
  const result = await withTransaction(async (session) => {
    const r = await ledgerAdjust({ userId: u._id, direction, amount, reason, adminId: admin._id }, session);
    await notify({ userId: u._id, type: direction === 'credit' ? 'bonus_credited' : 'payment_rejected',
      title: 'Balance adjusted',
      message: `Rs. ${amount} was ${direction === 'credit' ? 'added to' : 'deducted from'} your wallet by admin.`,
      reason }, session);
    return r;
  });
  await logAudit({ req, action: `Admin ${direction} Rs. ${amount}`, actionType: 'adjust', entityType: 'user',
    entityId: u._id, entityLabel: u.email, summary: reason, after: { direction, amount } });
  return { transaction: result.tx, ledgerCheck: await ledgerCheck(u._id) };
}