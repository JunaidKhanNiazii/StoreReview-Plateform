import { UserPackage, Notification } from '../models/index.js';
import { notify } from '../services/notification.service.js';
import { getSection } from '../services/settings.service.js';
import { addDays, daysLeft } from '../utils/date.js';

export async function runExpiryReminders() {
  const { notifyBeforeExpiryDays: days } = await getSection('packages');
  if (!days) return;
  const now = new Date();
  const soon = await UserPackage.find({ status: 'active', expiryDate: { $gt: now, $lte: addDays(now, days) } });
  let sent = 0;
  for (const up of soon) {
    // Is package ke liye reminder pehle bhej chuke hon to skip
    const already = await Notification.exists({
      user: up.user, type: 'package_expiring', createdAt: { $gte: up.startDate },
      message: new RegExp(`${up.snapshot.name}.*expires`),
    });
    if (already) continue;
    await notify({
      userId: up.user, type: 'package_expiring', title: 'Package expiring soon',
      message: `Your ${up.snapshot.name} expires in ${daysLeft(up.expiryDate)} day(s).`,
    });
    sent++;
  }
  if (sent) console.log(`[cron] expiry reminders sent: ${sent}`);
}