import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

export const TX_TYPES = [
  'task_payment', 'task_bonus', 'bonus', 'bonus_revoke', 'referral_commission',
  'package_purchase', 'withdrawal', 'withdrawal_refund', 'admin_adjustment', 'reversal',
];

const transactionSchema = new mongoose.Schema(
  {
    // Duplicate payment database level par rukti hai
    uniqueKey: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: TX_TYPES, required: true, index: true },
    direction: { type: String, enum: ['credit', 'debit'], required: true },
    amount: { ...rupees, required: true, min: 1 },
    status: {
      type: String,
      enum: ['pending', 'credited', 'completed', 'rejected', 'reversed'],
      default: 'credited',
      index: true,
    },
    // false = sirf record (jaise package_purchase), wallet balance par asar nahi
    affectsBalance: { type: Boolean, default: true },
    referenceType: { type: String, default: '' },
    reference: { type: mongoose.Schema.Types.ObjectId, default: null },
    reversalOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
    reason: { type: String, default: '' },
    // Us waqt ka rule/amount, baad mein rule badalne se nahi badlega
    snapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, createdAt: -1 });
transactionSchema.index(
  { reversalOf: 1 },
  { unique: true, name: 'one_reversal_per_entry', partialFilterExpression: { reversalOf: { $type: 'objectId' } } }
);

// Ledger kabhi delete nahi hota
for (const op of ['deleteOne', 'deleteMany', 'findOneAndDelete']) {
  transactionSchema.pre(op, function () {
    throw new Error('Transactions cannot be deleted');
  });
}

export default mongoose.model('Transaction', applyBase(transactionSchema));