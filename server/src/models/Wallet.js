import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const walletSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    // Sirf ledger.service is ko $inc karega. Negative kabhi nahi.
    balance: { type: Number, default: 0, min: 0, validate: Number.isInteger },
  },
  { timestamps: true }
);

export default mongoose.model('Wallet', applyBase(walletSchema));