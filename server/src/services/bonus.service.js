import { Bonus, UserBonus } from '../models/index.js';
import { daysLeft } from '../utils/date.js';

export async function listForUser(user) {
  const grants = await UserBonus.find({ user: user._id }).sort({ grantedAt: -1 });
  const now = new Date();
  const mapped = grants.map((g) => ({
    id: g.id, name: g.bonusName, amount: g.amount, grantedAt: g.grantedAt, expiresAt: g.expiresAt,
    status: g.status === 'granted' && g.expiresAt < now ? 'expired' : g.status,
    daysLeft: daysLeft(g.expiresAt),
  }));
  const available = await Bonus.find({
    status: 'active', startDate: { $lte: now }, endDate: { $gte: now },
    _id: { $nin: grants.map((g) => g.bonus) },
  }).select('name amount type requiredTasks endDate description');
  return {
    active: mapped.filter((g) => g.status === 'granted'),
    history: mapped.filter((g) => g.status !== 'granted'),
    available,
  };
}