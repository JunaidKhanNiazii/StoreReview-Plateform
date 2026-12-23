import { expireGrants } from '../services/bonusEngine.service.js';

export async function runBonusExpiry() {
  const n = await expireGrants();
  if (n) console.log(`[cron] bonus grants expired: ${n}`);
}