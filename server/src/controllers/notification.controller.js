import { Notification } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const PAGE = 15;

export const list = asyncHandler(async (req, res) => {
  const { page, filter } = req.query;
  const q = { user: req.user._id };
  if (filter === 'unread') q.read = false;
  else if (filter !== 'all') q.category = filter;
  const rows = await Notification.find(q).sort({ createdAt: -1 }).skip((page - 1) * PAGE).limit(PAGE + 1);
  res.json({ notifications: rows.slice(0, PAGE), hasMore: rows.length > PAGE });
});

export const unreadCount = asyncHandler(async (req, res) => {
  res.json({ count: await Notification.countDocuments({ user: req.user._id, read: false }) });
});

export const markRead = asyncHandler(async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { read: true });
  res.json({ success: true, id: req.params.id });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ success: true });
});

export const remove = asyncHandler(async (req, res) => {
  await Notification.deleteOne({ _id: req.params.id, user: req.user._id });
  res.json({ success: true, id: req.params.id });
});