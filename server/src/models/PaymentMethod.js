import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const paymentMethodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    logo: { type: String, maxlength: 2, default: '' },
    logoImage: { type: String, default: null },
    receivingAccountTitle: { type: String, required: true, trim: true },
    receivingAccountNumber: { type: String, required: true, match: /^03\d{9}$/ },
    instructions: { type: String, default: '' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

paymentMethodSchema.virtual('active').get(function () {
  return this.status === 'active';
});

export default mongoose.model('PaymentMethod', applyBase(paymentMethodSchema));