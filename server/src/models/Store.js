import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const storeSchema = new mongoose.Schema(
  {
    platform: { type: mongoose.Schema.Types.ObjectId, ref: 'Platform', required: true, index: true },
    name: { type: String, required: true, trim: true },
    logo: { type: String, default: null },
    logoBg: { type: String, default: '#f3f6fb' },
    verified: { type: Boolean, default: false },
    verifiedColor: { type: String, default: '#2563eb' },
    category: { type: String, default: '' },
    description: { type: String, default: '', maxlength: 200 },
    // Sirf display, user ki rating nahi
    rating: { type: Number, min: 0, max: 5, default: 0 },
    reviewsCount: { type: String, default: '0' },
    productsCount: { type: String, default: '0' },
    products: [{ name: String, image: { type: String, default: null } }],
    displayOrder: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
  },
  { timestamps: true }
);

storeSchema.index({ platform: 1, name: 1 }, { unique: true });

export default mongoose.model('Store', applyBase(storeSchema));