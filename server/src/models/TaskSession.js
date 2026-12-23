import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const sessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    dayKey: { type: String, required: true }, // PKT date "YYYY-MM-DD"
    startedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },

    // Start ke waqt ki copy
    requirements: { minViewSeconds: Number, minAwaySeconds: Number, minReviewChars: Number },

    // Server ne jo dekha
    visibleSeconds: { type: Number, default: 0 },
    watchedSeconds: { type: Number, default: 0 },
    lastProgressAt: Date,
    videoEnded: { type: Boolean, default: false },
    linkOpenedAt: Date,
    completedSteps: [{ type: String, enum: ['image_viewed', 'video_watched', 'link_opened', 'review_ready'] }],
    submitted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// TTL: expire hone ke 1 din baad session khud delete
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 86400 });

export default mongoose.model('TaskSession', applyBase(sessionSchema));