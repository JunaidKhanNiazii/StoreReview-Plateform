import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { Package, PaymentMethod, User, Wallet } from '../models/index.js';
import { generateReferralCode } from '../utils/generateCode.js';

await connectDB();

const packages = [
  { name: 'Package 1', tier: 'bronze', investment: 700, dailyEarning: 55, earnMin: 55, earnMax: 55, durationDays: 30, displayOrder: 1, features: ['Daily tasks', 'Team benefits'] },
  { name: 'Package 2', tier: 'silver', investment: 2000, dailyEarning: 150, earnMin: 100, earnMax: 200, durationDays: 30, displayOrder: 2, features: ['Higher review limit', 'More daily tasks', 'Team benefits'] },
  { name: 'Package 3', tier: 'gold', investment: 3500, dailyEarning: 900, earnMin: 800, earnMax: 1200, durationDays: 30, displayOrder: 3, features: ['Higher review limit', 'More daily tasks', 'Team benefits'] },
  { name: 'Package 4', tier: 'purple', investment: 6000, dailyEarning: 2000, earnMin: 1500, earnMax: 2500, durationDays: 30, displayOrder: 4, features: ['Higher review limit', 'More daily tasks', 'Team benefits'] },
];
for (const p of packages) await Package.updateOne({ name: p.name }, { $setOnInsert: p }, { upsert: true });

const methods = [
  { name: 'EasyPaisa', logo: 'EP', receivingAccountTitle: 'Change Me', receivingAccountNumber: '03001234567', order: 1 },
  { name: 'JazzCash', logo: 'JC', receivingAccountTitle: 'Change Me', receivingAccountNumber: '03011234567', order: 2 },
];
for (const m of methods) await PaymentMethod.updateOne({ name: m.name }, { $setOnInsert: m }, { upsert: true });

if (!(await User.exists({ email: 'admin@test.com' }))) {
  const admin = await User.create({
    name: 'Admin', email: 'admin@test.com', role: 'admin', emailVerified: true,
    passwordHash: await bcrypt.hash('Admin1234', 12), referralCode: generateReferralCode(),
  });
  await Wallet.create({ user: admin._id, balance: 0 });
  console.log('Admin created: admin@test.com / Admin1234 (password badal dena)');
}

console.log('Seed done');
await disconnectDB();