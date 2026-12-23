import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

const bonusSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    amount: { ...rupees, required: true, min: 1 },
    type: { type: String, enum: ['fixed', 'task_based'], required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', default: null }, // null = all
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    durationDays: { type: Number, required: true, min: 1 },
    requiredTasks: { type: Number, default: 0, min: 0 },
    maxTotalPayout: { type: Number, default: null },
    maxPerUser: { type: Number, default: 1 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Bonus', applyBase(bonusSchema));