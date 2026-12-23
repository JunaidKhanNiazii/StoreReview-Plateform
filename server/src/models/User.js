import mongoose from 'mongoose';
import { applyBase } from './plugins/baseSchema.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },
    status: { type: String, enum: ['active', 'blocked'], default: 'active', index: true },
    blockReason: { type: String, default: '' },
    emailVerified: { type: Boolean, default: false },
    emailCodeHash: { type: String, select: false },
    emailCodeExpires: { type: Date, select: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    avatar: { type: String, default: null },

    referralCode: { type: String, required: true, unique: true, index: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },

    activeUserPackage: { type: mongoose.Schema.Types.ObjectId, ref: 'UserPackage', default: null },
    pushEnabled: { type: Boolean, default: false },

    signupIp: String,
    signupDevice: String,
    lastLoginAt: Date,
    lastLoginIp: String,
  },
  { timestamps: true }
);

userSchema.virtual('joinedAt').get(function () {
  return this.createdAt;
});

applyBase(userSchema);
// passwordHash aur tokens kabhi response mein na jayein
const baseTransform = userSchema.get('toJSON').transform;
userSchema.set('toJSON', {
  ...userSchema.get('toJSON'),
  transform: (doc, ret) => {
    for (const k of ['passwordHash', 'emailCodeHash', 'emailCodeExpires', 'resetTokenHash', 'resetTokenExpires']) {
      delete ret[k];
    }
    return baseTransform(doc, ret);
  },
});

export default mongoose.model('User', userSchema);