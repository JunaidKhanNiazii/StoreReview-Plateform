import { User } from '../models/index.js';

export async function runCleanup() {
  const now = new Date();
  const r = await User.updateMany(
    { emailCodeExpires: { $lt: now } },
    { $unset: { emailCodeHash: '', emailCodeExpires: '' } }
  );
  const r2 = await User.updateMany(
    { resetTokenExpires: { $lt: now } },
    { $unset: { resetTokenHash: '', resetTokenExpires: '' } }
  );
  const n = (r.modifiedCount || 0) + (r2.modifiedCount || 0);
  if (n) console.log(`[cron] cleaned expired tokens: ${n}`);
}