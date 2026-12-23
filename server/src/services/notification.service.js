import { Notification } from '../models/index.js';

const CATEGORY = {
  payment_approved: 'payments', payment_rejected: 'payments',
  withdrawal_approved: 'payments', withdrawal_rejected: 'payments',
  package_activated: 'payments', package_rejected: 'payments', package_expiring: 'payments',
  bonus_credited: 'bonuses', bonus_expired: 'bonuses', bonus_expiring: 'bonuses',
  referral_pending: 'referrals', referral_credited: 'referrals', referral_rejected: 'referrals',
  ticket_reply: 'support',
};

export async function notify({ userId, type, title, message, reason = null, ticketId = null }, session) {
  const doc = { user: userId, type, category: CATEGORY[type], title, message, reason, ticketId };
  if (session) {
    const [n] = await Notification.create([doc], { session });
    return n;
  }
  return Notification.create(doc);
  // Web push yahan baad mein judega
}