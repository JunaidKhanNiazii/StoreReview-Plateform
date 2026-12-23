import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    tier: { type: String, enum: ['bronze', 'silver', 'gold', 'purple'], default: 'bronze' },
    investment: { ...rupees, required: true },
    dailyEarning: rupees, // sirf display
    earnMin: rupees,
    earnMax: rupees,
    dailyTaskLimit: { type: Number, default: 0, min: 0 },
    durationDays: { type: Number, required: true, min: 1 },
    expiryMode: { type: String, enum: ['from_activation', 'fixed'], default: 'from_activation' },
    fixedExpiryDate: Date,
    upgradePriceMode: { type: String, enum: ['full', 'difference'], default: 'difference' },
    features: [String],
    allowedPlatformIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Platform' }],
    displayOrder: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Package', applyBase(packageSchema));