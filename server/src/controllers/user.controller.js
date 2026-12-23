import bcrypt from 'bcryptjs';
import { User, AdminSession } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { getActivePackage } from '../services/package.service.js';

export const profile = asyncHandler(async (req, res) => {
  const current = await getActivePackage(req.user._id);
  res.json({
    ...req.user.toJSON(),
    activePackage: current && {
      name: current.snapshot.name, investment: current.snapshot.investment, expiryDate: current.expiryDate,
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  // Email kabhi yahan se nahi badlega
  const user = await User.findByIdAndUpdate(req.user._id, req.body, { new: true });
  res.json(user);
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw ApiError.badRequest('Current password is incorrect', 'WRONG_PASSWORD');
  }
  if (currentPassword === newPassword) {
    throw ApiError.badRequest('New password must be different', 'SAME_PASSWORD');
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  await AdminSession.updateMany({ user: user._id }, { revoked: true }); // baqi devices logout
  res.json({ success: true });
});