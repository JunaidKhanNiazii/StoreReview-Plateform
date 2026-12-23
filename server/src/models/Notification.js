import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

export const NOTIFICATION_TYPES = [
  'payment_approved', 'payment_rejected', 'withdrawal_approved', 'withdrawal_rejected',
  'package_activated', 'package_rejected', 'package_expiring',
  'bonus_credited', 'bonus_expired', 'bonus_expiring',
  'referral_pending', 'referral_credited', 'referral_rejected', 'ticket_reply',
];

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    category: { type: String, enum: ['payments', 'bonuses', 'referrals', 'support'], required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    reason: { type: String, default: null },
    ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'SupportTicket', default: null },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, read: 1, createdAt: -1 });
// 90 din baad khud delete
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

export default mongoose.model('Notification', applyBase(notificationSchema));