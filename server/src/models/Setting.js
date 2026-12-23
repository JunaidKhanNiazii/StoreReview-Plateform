import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

// Har section ek document: withdrawals, packages, tasks, support, team, rules, maintenance, referral
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, default: {} },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Setting', applyBase(settingSchema));