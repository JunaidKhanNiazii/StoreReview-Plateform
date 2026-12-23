import bcrypt from 'bcryptjs';
import { User, Wallet, AdminSession } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { generateReferralCode } from '../utils/generateCode.js';
import { withTransaction } from '../utils/withTransaction.js';
import {
  signAccess, signRefresh, verifyRefresh, sha256, randomToken, sixDigitCode,
} from '../utils/tokens.js';
import { sendVerificationCode, sendResetLink } from './email.service.js';
import { createReferrals, onEmailVerified } from './referral.service.js';
import { env } from '../config/env.js';

const REFRESH_DAYS = 7;
const CODE_MINUTES = 15;

async function uniqueReferralCode() {
  for (let i = 0; i < 5; i++) {
    const code = generateReferralCode();
    if (!(await User.exists({ referralCode: code }))) return code;
  }
  throw ApiError.conflict('Could not generate referral code, try again');
}

async function createSession(user, req) {
  const session = await AdminSession.create({
    user: user._id,
    refreshTokenHash: 'pending',
    device: (req.headers['user-agent'] || '').slice(0, 120),
    ip: req.ip,
    expiresAt: new Date(Date.now() + REFRESH_DAYS * 86400000),
  });
  const refreshToken = signRefresh(user._id, session._id);
  session.refreshTokenHash = sha256(refreshToken);
  await session.save();
  return { refreshToken, sessionId: session._id };
}

async function issueTokens(user, req) {
  const { refreshToken, sessionId } = await createSession(user, req);
  return { token: signAccess(user, sessionId), refreshToken, user: user.toJSON() };
}

export async function register(data, req) {
  if (await User.exists({ email: data.email })) {
    throw ApiError.conflict('This email is already registered', 'EMAIL_TAKEN');
  }

  let referrer = null;
  if (data.referralCode) {
    referrer = await User.findOne({ referralCode: data.referralCode });
    if (!referrer) throw ApiError.badRequest('Invalid referral code', 'INVALID_REFERRAL_CODE');
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const referralCode = await uniqueReferralCode();
  const code = sixDigitCode();

  const user = await withTransaction(async (session) => {
    const [u] = await User.create(
      [{
        name: data.name,
        email: data.email,
        phone: data.phone || '',
        passwordHash,
        referralCode,
        referredBy: referrer?._id || null,
        emailCodeHash: sha256(code),
        emailCodeExpires: new Date(Date.now() + CODE_MINUTES * 60000),
        signupIp: req.ip,
        signupDevice: (req.headers['user-agent'] || '').slice(0, 120),
      }],
      { session }
    );
    await Wallet.create([{ user: u._id, balance: 0 }], { session });
    return u;
  });

  // Referral commission ka kaam referral.service mein aayega (Part 6)
  await createReferrals(user, req);
  sendVerificationCode(user.email, user.name, code).catch((e) => console.error('Email failed:', e.message));
  return issueTokens(user, req);
}

export async function login({ email, password }, req) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw ApiError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
  if (user.status === 'blocked') {
    throw ApiError.forbidden('Your account has been suspended. Contact support.', 'ACCOUNT_BLOCKED');
  }
  user.lastLoginAt = new Date();
  user.lastLoginIp = req.ip;
  await user.save();
  return issueTokens(user, req);
}

export async function refresh(refreshToken) {
  let payload;
  try {
    payload = verifyRefresh(refreshToken);
  } catch {
    throw ApiError.unauthorized('Session expired', 'REFRESH_EXPIRED');
  }
  const session = await AdminSession.findById(payload.sid).select('+refreshTokenHash');
  if (!session || session.revoked || session.refreshTokenHash !== sha256(refreshToken)) {
    throw ApiError.unauthorized('Session expired', 'REFRESH_INVALID');
  }
  const user = await User.findById(payload.sub);
  if (!user) throw ApiError.unauthorized('User not found', 'NO_USER');
  if (user.status === 'blocked') throw ApiError.forbidden('Account suspended', 'ACCOUNT_BLOCKED');

  // Rotate: naya refresh token, purana bekar
  const newRefresh = signRefresh(user._id, session._id);
  session.refreshTokenHash = sha256(newRefresh);
  session.lastActiveAt = new Date();
  await session.save();
  return { token: signAccess(user, session._id), refreshToken: newRefresh };
}

export async function logout(refreshToken) {
  try {
    const payload = verifyRefresh(refreshToken);
    await AdminSession.updateOne({ _id: payload.sid }, { revoked: true });
  } catch { /* already invalid */ }
}

export async function sendVerification(user) {
  if (user.emailVerified) throw ApiError.badRequest('Email already verified', 'ALREADY_VERIFIED');
  const fresh = await User.findById(user._id).select('+emailCodeExpires');
  // 60 second ka gap
  if (fresh.emailCodeExpires && fresh.emailCodeExpires.getTime() - CODE_MINUTES * 60000 > Date.now() - 60000) {
    throw ApiError.badRequest('Please wait a minute before requesting another code', 'TOO_SOON');
  }
  const code = sixDigitCode();
  fresh.emailCodeHash = sha256(code);
  fresh.emailCodeExpires = new Date(Date.now() + CODE_MINUTES * 60000);
  await fresh.save();
  await sendVerificationCode(fresh.email, fresh.name, code);
  return { sent: true };
}

export async function verifyEmail(user, code) {
  const fresh = await User.findById(user._id).select('+emailCodeHash +emailCodeExpires');
  if (fresh.emailVerified) return { verified: true };
  if (!fresh.emailCodeHash || !fresh.emailCodeExpires || fresh.emailCodeExpires < new Date()) {
    throw ApiError.badRequest('Code expired. Request a new one.', 'CODE_EXPIRED');
  }
  if (fresh.emailCodeHash !== sha256(code)) {
    throw ApiError.badRequest('Incorrect code', 'CODE_INVALID');
  }
  fresh.emailVerified = true;
  fresh.emailCodeHash = undefined;
  fresh.emailCodeExpires = undefined;
  await fresh.save();
  await onEmailVerified(fresh);
  // Pending referral ko awaiting_approval karna referral.service mein hoga (Part 6)
  return { verified: true };
}

export async function forgotPassword(email) {
  const user = await User.findOne({ email });
  // Hamesha same jawab, taake koi email check na kar sake
  if (user) {
    const token = randomToken();
    user.resetTokenHash = sha256(token);
    user.resetTokenExpires = new Date(Date.now() + 30 * 60000);
    await user.save();
    sendResetLink(user.email, user.name, token).catch((e) => console.error('Email failed:', e.message));
  }
  return { sent: true };
}

export async function resetPassword({ token, password }) {
  const user = await User.findOne({
    resetTokenHash: sha256(token),
    resetTokenExpires: { $gt: new Date() },
  }).select('+resetTokenHash +resetTokenExpires');
  if (!user) throw ApiError.badRequest('Reset link is invalid or expired', 'RESET_INVALID');

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  // Purane sab sessions logout
  await AdminSession.updateMany({ user: user._id }, { revoked: true });
  return { reset: true };
}