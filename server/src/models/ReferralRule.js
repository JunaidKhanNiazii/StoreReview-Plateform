import mongoose from 'mongoose';
import { applyBase, rupees } from './plugins/baseSchema.js';

const ruleSchema = new mongoose.Schema(
  {
    version: { type: Number, required: true, unique: true },
    levels: { type: Number, min: 1, max: 5, required: true },
    // [{ level: 1, package: ObjectId, amount: 100 }]
    cells: [{
      level: { type: Number, required: true },
      package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
      amount: rupees,
      _id: false,
    }],
    isCurrent: { type: Boolean, default: false, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedCells: [{ level: Number, package: String, from: Number, to: Number, _id: false }],
    note: String,
  },
  { timestamps: true }
);

export default mongoose.model('ReferralRule', applyBase(ruleSchema));