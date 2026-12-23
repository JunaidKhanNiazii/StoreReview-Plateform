import { connectDB, disconnectDB } from '../config/db.js';
import { User, Wallet, Transaction } from '../models/index.js';
import { withTransaction } from '../utils/withTransaction.js';
import { creditUser, debitUser, reverseEntry, ledgerCheck } from '../services/ledger.service.js';

await connectDB();
const user = await User.findOne({ email: 'test@example.com' });
if (!user) throw new Error('test@example.com user nahi mila');
const uid = user._id;
const stamp = Date.now();

const log = async (label) => {
  const w = await Wallet.findOne({ user: uid });
  console.log(label.padEnd(34), 'balance =', w.balance);
};

await log('start');

// 1) Credit 500
let r = await withTransaction((s) => creditUser({ userId: uid, type: 'task_payment', amount: 500, uniqueKey: `test:${stamp}:a` }, s));
await log('after credit 500');

// 2) Wahi key dobara: paisa dobara nahi jana chahiye
r = await withTransaction((s) => creditUser({ userId: uid, type: 'task_payment', amount: 500, uniqueKey: `test:${stamp}:a` }, s));
console.log('duplicate created?', r.created, '(false hona chahiye)');
await log('after duplicate attempt');

// 3) Withdraw hold 300
await withTransaction((s) => debitUser({ userId: uid, type: 'withdrawal', amount: 300, status: 'pending', uniqueKey: `test:${stamp}:w` }, s));
await log('after hold 300');

// 4) Balance se zyada debit
try {
  await withTransaction((s) => debitUser({ userId: uid, type: 'withdrawal', amount: 999999, uniqueKey: `test:${stamp}:big` }, s));
} catch (e) { console.log('overdraw blocked:', e.code); }
await log('after overdraw attempt');

await withTransaction((s) => creditUser({ userId: uid, type: 'task_payment', amount: 1000, uniqueKey: `test:${stamp}:extra` }, s));

// 5) Reversal
const first = await Transaction.findOne({ uniqueKey: `test:${stamp}:a` });
await withTransaction((s) => reverseEntry({ txId: first._id, reason: 'test reversal entry', adminId: uid }, s));
await log('after reversal');
try {
  await withTransaction((s) => reverseEntry({ txId: first._id, reason: 'second try here', adminId: uid }, s));
} catch (e) { console.log('2nd reversal blocked:', e.code); }

console.log('ledger check:', await ledgerCheck(uid));
await disconnectDB();