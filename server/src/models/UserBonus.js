import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

const userBonusSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    bonus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bonus', required: true },
    bonusType: { type: String, enum: ['fixed', 'task_based'], required: true },
    bonusName: String,
    amount: { ...rupees, required: true },
    // Task-based: kis submission par mila (duplicate rokne ke liye)
    submission: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskSubmission' },
    grantedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true, index: true },
    status: { type: String, enum: ['granted', 'expired', 'revoked'], default: 'granted', index: true },
    revokeReason: String,
  },
  { timestamps: true }
);

// Fixed: ek user ko ek baar
userBonusSchema.index(
  { user: 1, bonus: 1 },
  { unique: true, name: 'one_fixed_grant_per_user', partialFilterExpression: { bonusType: 'fixed' } }
);
// Task-based: ek submission par ek hi baar
userBonusSchema.index(
  { bonus: 1, submission: 1 },
  { unique: true, name: 'one_grant_per_submission', partialFilterExpression: { submission: { $type: 'objectId' } } }
);

export default mongoose.model('UserBonus', applyBase(userBonusSchema));