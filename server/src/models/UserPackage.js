import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

const userPackageSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
    // Activation ke waqt ki copy, baad mein package badalne se ye nahi badlega
    snapshot: {
      name: String,
      investment: rupees,
      dailyEarning: rupees,
      dailyTaskLimit: Number,
      durationDays: Number,
      allowedPlatformIds: [mongoose.Schema.Types.ObjectId],
    },
    startDate: { type: Date, required: true },
    expiryDate: { type: Date, required: true, index: true },
    status: { type: String, enum: ['active', 'expired', 'replaced'], default: 'active', index: true },
    request: { type: mongoose.Schema.Types.ObjectId, ref: 'PackageRequest' },
  },
  { timestamps: true }
);

// Aik user ke liye ek hi active package
userPackageSchema.index(
  { user: 1 },
  { unique: true, name: 'one_active_package_per_user', partialFilterExpression: { status: 'active' } }
);
// Normal queries ke liye
userPackageSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('UserPackage', applyBase(userPackageSchema));