import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

const referralSchema = new mongoose.Schema(
  {
    referrer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    newUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    level: { type: Number, min: 1, max: 5, required: true },
    commission: { ...rupees, required: true },
    // Register ke waqt ka rule
    ruleSnapshot: {
      version: Number,
      level: Number,
      packageName: String,
      amount: Number,
      ruleDate: Date,
    },
    chain: [{ level: Number, user: mongoose.Schema.Types.ObjectId, name: String, _id: false }],
    newUserIp: String,
    newUserDevice: String,
    referrerIp: String,
    referrerDevice: String,
    status: {
      type: String,
      enum: ['pending', 'awaiting_approval', 'credited', 'rejected'],
      default: 'pending',
      index: true,
    },
    rejectReason: { type: String, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
  },
  { timestamps: true }
);

// Duplicate commission nahi
referralSchema.index({ referrer: 1, newUser: 1, level: 1 }, { unique: true, name: 'one_commission_per_level' });

export default mongoose.model('Referral', applyBase(referralSchema));