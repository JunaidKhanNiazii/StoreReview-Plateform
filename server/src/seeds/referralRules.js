import { connectDB, disconnectDB } from '../config/db.js';
import { Package, ReferralRule } from '../models/index.js';

await connectDB();
if (await ReferralRule.exists({ isCurrent: true })) {
  console.log('Rules already exist');
} else {
  const pkgs = await Package.find().sort({ investment: 1 });
  const base = [[70, 200, 350, 600], [35, 100, 175, 300], [14, 40, 70, 120]];
  const cells = [];
  base.forEach((row, li) => row.forEach((amount, pi) => {
    if (pkgs[pi]) cells.push({ level: li + 1, package: pkgs[pi]._id, amount });
  }));
  await ReferralRule.create({ version: 1, levels: 3, cells, isCurrent: true, note: 'Initial rules created' });
  console.log('Referral rules seeded');
}
await disconnectDB();