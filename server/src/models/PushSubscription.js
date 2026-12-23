import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    endpoint: { type: String, required: true, unique: true },
    keys: { p256dh: String, auth: String },
    device: String,
  },
  { timestamps: true }
);

export default mongoose.model('PushSubscription', applyBase(schema));