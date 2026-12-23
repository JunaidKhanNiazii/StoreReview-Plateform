import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

const withdrawalSchema = new mongoose.Schema(
  {
    requestNo: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { ...rupees, required: true, min: 1 },
    fee: rupees,
    // User ne jo likha wo us waqt ki copy
    method: { type: mongoose.Schema.Types.ObjectId, ref: 'PaymentMethod', required: true },
    methodName: { type: String, required: true },
    accountTitle: { type: String, required: true },
    accountNumber: { type: String, required: true },

    status: { type: String, enum: ['pending', 'completed', 'rejected'], default: 'pending', index: true },
    adminTransactionId: { type: String, default: null },
    proofUrl: { type: String, default: null },
    note: { type: String, default: '' },
    rejectReason: { type: String, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
    paidAt: Date,
    holdTransaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
  },
  { timestamps: true }
);

withdrawalSchema.virtual('requestedAt').get(function () {
  return this.createdAt;
});

export default mongoose.model('Withdrawal', applyBase(withdrawalSchema));