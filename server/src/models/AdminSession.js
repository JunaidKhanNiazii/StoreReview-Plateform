import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    refreshTokenHash: { type: String, required: true, select: false },
    device: String,
    ip: String,
    lastActiveAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    revoked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Expire hone par khud delete
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('AdminSession', applyBase(schema));