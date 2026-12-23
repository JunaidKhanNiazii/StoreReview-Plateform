import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const platformSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    logo: { type: String, default: null },
    bannerImage: { type: String, default: null },
    theme: {
      from: { type: String, default: '#073b9d' },
      to: { type: String, default: '#168df2' },
    },
    description: { type: String, default: '' },
    status: { type: String, enum: ['active', 'coming_soon', 'inactive'], default: 'coming_soon', index: true },
    allowedPackageIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Package' }],
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Platform', applyBase(platformSchema));