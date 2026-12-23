import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    method: { type: mongoose.Schema.Types.ObjectId, ref: 'PaymentMethod', required: true },
    accountTitle: { type: String, required: true, trim: true, minlength: 3, maxlength: 50 },
    accountNumber: { type: String, required: true, match: /^03\d{9}$/ },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

schema.index({ user: 1, method: 1, accountNumber: 1 }, { unique: true });

export default mongoose.model('UserPaymentAccount', applyBase(schema));