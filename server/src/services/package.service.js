import { Package, UserPackage, PackageRequest, PaymentMethod, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { addDays, daysLeft } from '../utils/date.js';
import { getSection } from './settings.service.js';

export async function getActivePackage(userId) {
  const up = await UserPackage.findOne({ user: userId, status: 'active' });
  if (up && up.expiryDate < new Date()) {
    up.status = 'expired';
    await up.save();
    await User.updateOne({ _id: userId }, { activeUserPackage: null });
    return null;
  }
  return up;
}

export function amountToPay(pkg, current) {
  if (!current) return pkg.investment;
  if (pkg.upgradePriceMode === 'difference') {
    return Math.max(pkg.investment - current.snapshot.investment, 0);
  }
  return pkg.investment;
}

export async function upgradeDaysLeft(user) {
  const s = await getSection('packages');
  const end = addDays(user.createdAt, s.upgradeWindowDays);
  return daysLeft(end);
}

export async function listForUser(user) {
  const [pkgs, current, pending, daysRemaining] = await Promise.all([
    Package.find({ status: 'active' }).sort({ displayOrder: 1, investment: 1 }),
    getActivePackage(user._id),
    PackageRequest.findOne({ user: user._id, status: 'pending' }),
    upgradeDaysLeft(user),
  ]);
  return {
    packages: pkgs.map((p) => ({ ...p.toJSON(), amountToPay: amountToPay(p, current) })),
    currentPackage: current && {
      id: current.id, packageId: String(current.package), status: current.status,
      name: current.snapshot.name, investment: current.snapshot.investment,
      startDate: current.startDate, expiryDate: current.expiryDate,
    },
    upgradeDaysLeft: daysRemaining,
    pendingRequest: pending && { id: pending.id, packageId: String(pending.package) },
  };
}

export async function getOne(user, id) {
  const pkg = await Package.findById(id);
  if (!pkg || pkg.status !== 'active') throw ApiError.notFound('Package not found');
  const current = await getActivePackage(user._id);
  return { ...pkg.toJSON(), amountToPay: amountToPay(pkg, current) };
}

export async function createRequest(user, body) {
  if (user.role === 'admin') throw ApiError.forbidden('Admin accounts cannot buy packages', 'FORBIDDEN');
  const pkg = await Package.findById(body.packageId);
  if (!pkg || pkg.status !== 'active') throw ApiError.notFound('Package not found');
  const method = await PaymentMethod.findById(body.methodId);
  if (!method || method.status !== 'active') throw ApiError.badRequest('Payment method not available', 'METHOD_UNAVAILABLE');

  const current = await getActivePackage(user._id);
  if (current && pkg.investment <= current.snapshot.investment && String(current.package) !== String(pkg._id)) {
    throw ApiError.badRequest('You can only upgrade to a higher package', 'NOT_AN_UPGRADE');
  }
  if (current) {
    const days = await upgradeDaysLeft(user);
    if (days <= 0) throw ApiError.badRequest('Upgrade window closed', 'UPGRADE_WINDOW_CLOSED');
  }
  if (await PackageRequest.exists({ user: user._id, status: 'pending' })) {
    throw ApiError.conflict('You already have a request under review', 'REQUEST_PENDING');
  }
  const txn = body.transactionId.trim().toUpperCase();
  if (await PackageRequest.exists({ transactionId: txn, status: { $in: ['pending', 'approved'] } })) {
    throw ApiError.conflict('This transaction ID was already used', 'DUPLICATE_TXN');
  }

  const doc = await PackageRequest.create({
    user: user._id, package: pkg._id,
    packageSnapshot: { name: pkg.name, investment: pkg.investment, durationDays: pkg.durationDays },
    currentPackageSnapshot: current ? { name: current.snapshot.name, investment: current.snapshot.investment } : undefined,
    isUpgrade: Boolean(current),
    amountToPay: amountToPay(pkg, current),
    method: method._id, methodName: method.name,
    transactionId: txn, senderNumber: body.senderNumber, screenshotUrl: body.screenshotUrl,
  });
  return doc;
}

export async function getRequest(user, id) {
  const r = await PackageRequest.findOne({ _id: id, user: user._id });
  if (!r) throw ApiError.notFound('Request not found');
  return {
    id: r.id, type: 'package', status: r.status, submittedAt: r.createdAt,
    packageName: r.packageSnapshot.name, packageId: String(r.package),
    amount: r.amountToPay, rejectReason: r.rejectReason,
  };
}

export async function cancelRequest(user, id) {
  const r = await PackageRequest.findOneAndUpdate(
    { _id: id, user: user._id, status: 'pending' }, { status: 'cancelled' }, { new: true }
  );
  if (!r) throw ApiError.badRequest('Request cannot be cancelled', 'CANNOT_CANCEL');
  return { success: true };
}