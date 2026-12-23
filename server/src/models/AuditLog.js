import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const auditSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    who: { type: String, required: true },
    action: { type: String, required: true },
    actionType: {
      type: String,
      enum: ['create', 'update', 'approve', 'reject', 'delete', 'login', 'adjust'],
      required: true,
      index: true,
    },
    entityType: { type: String, required: true, index: true },
    entityId: { type: String, required: true },
    entityLabel: { type: String, default: '' },
    summary: { type: String, default: '' },
    before: { type: mongoose.Schema.Types.Mixed, default: null },
    after: { type: mongoose.Schema.Types.Mixed, default: null },
    ip: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditSchema.index({ createdAt: -1 });

// Audit read-only: edit/delete nahi
for (const op of ['updateOne', 'updateMany', 'findOneAndUpdate', 'deleteOne', 'deleteMany', 'findOneAndDelete']) {
  auditSchema.pre(op, function () {
    throw new Error('Audit logs cannot be modified');
  });
}

export default mongoose.model('AuditLog', applyBase(auditSchema));