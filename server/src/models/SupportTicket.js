import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const messageSchema = new mongoose.Schema(
  {
    sender: { type: String, enum: ['user', 'admin'], required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: { type: String, default: '' },
    image: { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const noteSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    authorName: String,
    text: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const ticketSchema = new mongoose.Schema(
  {
    ticketNo: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, enum: ['Payment', 'Withdrawal', 'Task', 'Package', 'Other'], required: true },
    subject: { type: String, required: true, maxlength: 100 },
    reference: { type: String, default: '' },
    status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open', index: true },
    assignedAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    messages: [messageSchema],
    internalNotes: [noteSchema],
    lastReplyBy: { type: String, enum: ['user', 'admin'], default: 'user' },
    lastReplyAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('SupportTicket', applyBase(ticketSchema));