import { UserPackage, User } from '../models/index.js';
import { notify } from '../services/notification.service.js';

export async function runPackageExpiry() {
  const due = await UserPackage.find({ status: 'active', expiryDate: { $lt: new Date() } });
  for (const up of due) {
    // Atomic: sirf active wala hi expire hoga, dobara chale to skip
    const r = await UserPackage.updateOne({ _id: up._id, status: 'active' }, { status: 'expired' });
    if (!r.modifiedCount) continue;
    await User.updateOne({ _id: up.user, activeUserPackage: up._id }, { activeUserPackage: null });
    await notify({
      userId: up.user, type: 'package_expiring', title: 'Package expired',
      message: `Your ${up.snapshot.name} has expired. Renew it to keep earning.`,
    });
  }
  if (due.length) console.log(`[cron] packages expired: ${due.length}`);
}