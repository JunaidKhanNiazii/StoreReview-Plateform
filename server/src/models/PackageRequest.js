import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

const packageRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
    packageSnapshot: { name: String, investment: rupees, durationDays: Number },
    currentPackageSnapshot: { name: String, investment: rupees },
    isUpgrade: { type: Boolean, default: false },
    amountToPay: { ...rupees, required: true },

    method: { type: mongoose.Schema.Types.ObjectId, ref: 'PaymentMethod', required: true },
    methodName: String,
    transactionId: { type: String, required: true, trim: true, uppercase: true },
    senderNumber: { type: String, required: true },
    screenshotUrl: { type: String, required: true },

    status: { type: String, enum: ['pending', 'approved', 'rejected', 'cancelled'], default: 'pending', index: true },
    rejectReason: { type: String, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
  },
  { timestamps: true }
);

// Same transaction ID dobara nahi (rejected/cancelled wala dobara use ho sakta hai)
packageRequestSchema.index(
  { transactionId: 1 },
  { unique: true, name: 'unique_active_txn_id', partialFilterExpression: { status: { $in: ['pending', 'approved'] } } }
);
// Aik user ki ek waqt mein ek hi pending request
packageRequestSchema.index(
  { user: 1 },
  { unique: true, name: 'one_pending_request_per_user', partialFilterExpression: { status: 'pending' } }
);
// Normal queries ke liye
packageRequestSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('PackageRequest', applyBase(packageRequestSchema));