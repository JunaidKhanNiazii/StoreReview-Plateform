import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('CannedReply', applyBase(schema));