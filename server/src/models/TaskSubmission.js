import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    platform: { type: mongoose.Schema.Types.ObjectId, ref: 'Platform', required: true },
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskSession' },
    dayKey: { type: String, required: true },
    taskType: { type: String, enum: ['image', 'video', 'link'], required: true },

    rating: { type: Number, min: 1, max: 5, required: true },
    reviewText: { type: String, default: '' },

    // Submit ke waqt ki copy
    payment: { ...rupees, required: true },
    bonus: rupees,
    total: { ...rupees, required: true },
    storeSnapshot: { name: String, platformName: String },
    evidence: {
      startedAt: Date,
      timeSpentSeconds: Number,
      videoWatchedPercent: Number,
      linkOpenedAt: Date,
      timeAwaySeconds: Number,
      checks: [{ label: String, passed: Boolean }],
    },
    ip: String,
    flags: [String],

    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    rejectReason: { type: String, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
  },
  { timestamps: true }
);

// Ek user, ek store, ek din mein ek hi submission (pending/approved)
submissionSchema.index(
  { user: 1, store: 1, dayKey: 1 },
  { unique: true, name: 'one_submission_per_store_per_day', partialFilterExpression: { status: { $in: ['pending', 'approved'] } } }
);

export default mongoose.model('TaskSubmission', applyBase(submissionSchema));