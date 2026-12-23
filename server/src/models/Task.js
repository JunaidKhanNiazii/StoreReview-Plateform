import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

const taskSchema = new mongoose.Schema(
  {
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    title: { type: String, required: true, trim: true },
    instructions: { type: String, default: '' },
    type: { type: String, enum: ['image', 'video', 'link'], required: true },
    status: { type: String, enum: ['draft', 'active', 'inactive'], default: 'draft', index: true },

    imageUrls: [String],
    videoUrl: String,
    videoDuration: { type: Number, min: 0 },
    linkUrl: String,
    linkTitle: String,

    payment: { ...rupees, required: true },
    // package id (string) -> amount override. Khali = default payment
    perPackagePayment: { type: Map, of: Number, default: {} },

    bonusEnabled: { type: Boolean, default: false },
    bonusAmount: rupees,
    bonusEligibility: { type: String, enum: ['always', 'after_n_tasks', 'date_range'], default: 'always' },
    bonusAfterN: { type: Number, default: 0 },
    bonusStartDate: Date,
    bonusEndDate: Date,
    bonusMaxTotal: { type: Number, default: null },

    verificationRequired: { type: Boolean, default: true },
    minViewSeconds: { type: Number, default: 10 },
    minAwaySeconds: { type: Number, default: 15 },
    minReviewChars: { type: Number, default: 20 },
    allowRetry: { type: Boolean, default: false },

    startDate: Date,
    endDate: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Task', applyBase(taskSchema));