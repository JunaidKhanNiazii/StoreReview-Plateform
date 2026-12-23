import { PackageRequest, Package, UserPackage, User } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { addDays } from '../../utils/date.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { postEntry } from '../ledger.service.js';
import { notify } from '../notification.service.js';
import { logAudit } from '../audit.service.js';

const processed = () => ApiError.conflict('Already processed', 'ALREADY_PROCESSED');

export async function approve(admin, id, req) {
  const result = await withTransaction(async (session) => {
    const r = await PackageRequest.findOneAndUpdate(
      { _id: id, status: 'pending' },
      { status: 'approved', reviewedBy: admin._id, reviewedAt: new Date() },
      { returnDocument: 'after', session }
    );
    if (!r) throw processed();

    const pkg = await Package.findById(r.package).session(session);
    const now = new Date();
    const expiryDate = pkg.expiryMode === 'fixed' && pkg.fixedExpiryDate ? pkg.fixedExpiryDate : addDays(now, pkg.durationDays);

    // Purana active package pehle replace (unique index ki wajah se)
    await UserPackage.updateMany({ user: r.user, status: 'active' }, { status: 'replaced' }, { session });
    const [up] = await UserPackage.create([{
      user: r.user, package: pkg._id, request: r._id, startDate: now, expiryDate,
      snapshot: {
        name: pkg.name, investment: pkg.investment, dailyEarning: pkg.dailyEarning,
        dailyTaskLimit: pkg.dailyTaskLimit, durationDays: pkg.durationDays, allowedPlatformIds: pkg.allowedPlatformIds,
      },
    }], { session });
    await User.updateOne({ _id: r.user }, { activeUserPackage: up._id }, { session });

    // Record only: paisa bahar se aaya, wallet par asar nahi
    if (r.amountToPay > 0) {
      await postEntry({
        userId: r.user, type: 'package_purchase', direction: 'debit', amount: r.amountToPay,
        status: 'completed', affectsBalance: false, uniqueKey: `package_purchase:${r._id}`,
        referenceType: 'package_request', reference: r._id,
        snapshot: { package: pkg.name, method: r.methodName, transactionId: r.transactionId },
      }, session);
    }
    await notify({
      userId: r.user, type: 'package_activated', title: 'Package activated',
      message: `Your ${pkg.name} is now active until ${expiryDate.toDateString()}.`,
    }, session);
    return { r, up };
  });
  await logAudit({ req, action: 'Approved package request', actionType: 'approve', entityType: 'package_request',
    entityId: result.r._id, summary: `${result.r.packageSnapshot.name} for user ${result.r.user}`, after: { status: 'approved' } });
  return { id: result.r.id, status: 'approved', expiryDate: result.up.expiryDate };
}

export async function reject(admin, id, reason, req) {
  const r = await PackageRequest.findOneAndUpdate(
    { _id: id, status: 'pending' },
    { status: 'rejected', rejectReason: reason, reviewedBy: admin._id, reviewedAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!r) throw processed();
  await notify({ userId: r.user, type: 'package_rejected', title: 'Payment rejected',
    message: 'Your package payment was rejected.', reason });
  await logAudit({ req, action: 'Rejected package request', actionType: 'reject', entityType: 'package_request',
    entityId: r._id, summary: reason, after: { status: 'rejected', reason } });
  return { id: r.id, status: 'rejected' };
}