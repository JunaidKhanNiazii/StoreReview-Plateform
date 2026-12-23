import { Bonus, UserBonus, TaskSubmission, UserPackage } from '../models/index.js';
import { creditUser } from './ledger.service.js';
import { notify } from './notification.service.js';
import { addDays } from '../utils/date.js';

// Task approve hone ke baad (isi transaction ke andar) call hota hai
export async function evaluateBonuses({ userId, submission }, session) {
  const now = new Date();
  const up = await UserPackage.findOne({ user: userId, status: 'active', expiryDate: { $gt: now } }).session(session);
  if (!up) return [];

  const bonuses = await Bonus.find({
    status: 'active', startDate: { $lte: now }, endDate: { $gte: now },
    $or: [{ package: null }, { package: up.package }],
  }).session(session);

  const approvedCount = await TaskSubmission.countDocuments({ user: userId, status: 'approved' }).session(session);
  const granted = [];

  for (const b of bonuses) {
    if (approvedCount < b.requiredTasks) continue;

    const mine = await UserBonus.countDocuments({ user: userId, bonus: b._id, status: { $ne: 'revoked' } }).session(session);
    if (mine >= b.maxPerUser) continue;

    if (b.maxTotalPayout) {
      const [agg] = await UserBonus.aggregate([
        { $match: { bonus: b._id, status: { $ne: 'revoked' } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]).session(session);
      if ((agg?.total || 0) + b.amount > b.maxTotalPayout) continue;
    }

    const doc = {
      user: userId, bonus: b._id, bonusType: b.type, bonusName: b.name, amount: b.amount,
      expiresAt: new Date(Math.min(addDays(now, b.durationDays).getTime(), b.endDate.getTime() + 86400000)),
    };
    if (b.type === 'task_based') doc.submission = submission._id;

    try {
      const [g] = await UserBonus.create([doc], { session });
      await creditUser({
        userId, type: 'bonus', amount: b.amount, uniqueKey: `bonus:${g._id}`,
        referenceType: 'bonus', reference: g._id,
        snapshot: { bonusId: String(b._id), name: b.name, type: b.type, durationDays: b.durationDays },
      }, session);
      await notify({ userId, type: 'bonus_credited', title: 'Bonus received',
        message: `You received Rs. ${b.amount} (${b.name}).` }, session);
      granted.push(g);
    } catch (e) {
      if (e?.code !== 11000) throw e; // duplicate = pehle mil chuka, theek hai
    }
  }
  return granted;
}

// Cron (Part 7) is function ko chalayega
export async function expireGrants() {
  const now = new Date();
  const due = await UserBonus.find({ status: 'granted', expiresAt: { $lt: now } });
  for (const g of due) {
    g.status = 'expired';
    await g.save();
    await notify({ userId: g.user, type: 'bonus_expired', title: 'Bonus expired',
      message: `Your bonus '${g.bonusName}' has expired.` });
  }
  return due.length;
}