import { User, Referral, ReferralRule, UserPackage } from '../models/index.js';
import { notify } from './notification.service.js';
import { getSection } from './settings.service.js';
import { maskEmail, maskPhone } from '../utils/mask.js';

// Register ke baad call hota hai
export async function createReferrals(newUser, req) {
  if (!newUser.referredBy) return;
  const rule = await ReferralRule.findOne({ isCurrent: true });
  if (!rule) return;

  const chain = [];
  let cursor = await User.findById(newUser.referredBy);
  for (let level = 1; cursor && level <= rule.levels; level++) {
    chain.push({ level, user: cursor._id, name: cursor.name });
    cursor = cursor.referredBy ? await User.findById(cursor.referredBy) : null;
  }

  for (const link of chain) {
    const up = await UserPackage.findOne({ user: link.user, status: 'active', expiryDate: { $gt: new Date() } });
    if (!up) continue; // referrer ka active package nahi = commission nahi
    const cell = rule.cells.find((c) => c.level === link.level && String(c.package) === String(up.package));
    if (!cell || cell.amount <= 0) continue;
    try {
      await Referral.create({
        referrer: link.user, newUser: newUser._id, level: link.level, commission: cell.amount,
        ruleSnapshot: { version: rule.version, level: link.level, packageName: up.snapshot.name, amount: cell.amount, ruleDate: rule.createdAt },
        chain, newUserIp: newUser.signupIp, newUserDevice: newUser.signupDevice,
        status: newUser.emailVerified ? 'awaiting_approval' : 'pending',
      });
      await notify({
        userId: link.user, type: 'referral_pending', title: 'New referral',
        message: `${newUser.name} joined using your link. Commission is pending.`,
      });
    } catch (e) {
      if (e?.code !== 11000) throw e; // duplicate: pehle se bana hua
    }
  }
}

// Email verify hone par
export async function onEmailVerified(user) {
  await Referral.updateMany({ newUser: user._id, status: 'pending' }, { status: 'awaiting_approval' });
}

const LEVEL_OF = (n) => (n >= 20 ? 5 : n >= 10 ? 4 : n >= 5 ? 3 : n >= 2 ? 2 : 1);
const THRESH = [0, 2, 5, 10, 20];

export async function getTeam(user) {
  const [settings, refs, rule] = await Promise.all([
    getSection('team'),
    Referral.find({ referrer: user._id }).populate('newUser', 'name email phone createdAt').sort({ createdAt: -1 }),
    ReferralRule.findOne({ isCurrent: true }).populate('cells.package', 'name'),
  ]);
  const mask = settings.maskMemberContacts;
  const direct = refs.filter((r) => r.level === 1).length;
  const level = LEVEL_OF(direct);
  const next = THRESH[level];

  const sum = (st) => refs.filter((r) => st.includes(r.status)).reduce((s, r) => s + r.commission, 0);
  return {
    stats: {
      totalReferrals: direct, teamMembers: refs.length, level,
      nextLevelAt: next ?? null, referralsToNextLevel: next ? Math.max(next - direct, 0) : 0,
      totalEarned: sum(['credited']), pendingCommission: sum(['pending', 'awaiting_approval']),
    },
    settings: { siteUrl: settings.siteUrl, maskMemberContacts: mask },
    referralCode: user.referralCode,
    members: refs.map((r) => ({
      id: r.id, name: r.newUser?.name, level: r.level, status: r.status, commission: r.commission,
      email: mask ? maskEmail(r.newUser?.email) : r.newUser?.email,
      phone: mask ? maskPhone(r.newUser?.phone) : r.newUser?.phone,
      joinedAt: r.newUser?.createdAt,
    })),
    rules: rule
      ? rule.cells.filter((c) => c.amount > 0).map((c) => `Level ${c.level}, ${c.package?.name}: Rs. ${c.amount}`)
      : [],
  };
}