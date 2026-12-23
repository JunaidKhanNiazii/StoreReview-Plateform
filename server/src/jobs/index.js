import cron from 'node-cron';
import { runBonusExpiry } from './bonusExpiry.job.js';
import { runPackageExpiry } from './packageExpiry.job.js';
import { runExpiryReminders } from './expiryReminders.job.js';
import { runCleanup } from './cleanup.job.js';

const TZ = 'Asia/Karachi';
const safe = (name, fn) => async () => {
  try { await fn(); } catch (e) { console.error(`[cron] ${name} failed:`, e.message); }
};

export function startJobs() {
  cron.schedule('0 * * * *', safe('bonusExpiry', runBonusExpiry), { timezone: TZ });
  cron.schedule('5 * * * *', safe('packageExpiry', runPackageExpiry), { timezone: TZ });
  cron.schedule('0 9 * * *', safe('expiryReminders', runExpiryReminders), { timezone: TZ });
  cron.schedule('0 3 * * *', safe('cleanup', runCleanup), { timezone: TZ });
  console.log('Cron jobs started (PKT)');
}

// Test ke liye hath se chalane wale
export const jobs = { runBonusExpiry, runPackageExpiry, runExpiryReminders, runCleanup };