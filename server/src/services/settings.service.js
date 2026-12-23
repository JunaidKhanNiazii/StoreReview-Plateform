import { Setting } from '../models/index.js';

export const DEFAULT_SETTINGS = {
  withdrawals: {
    minWithdrawal: 500, maxPerRequest: null, withdrawalFee: 0, feeType: 'fixed',
    processingTime: '1-3 business days', withdrawalWindow: '10:00 AM - 8:00 PM PKT',
    approvalTimeText: '24 Hours',
  },
  packages: { upgradeWindowDays: 5, allowRenewalAfterExpiry: true, notifyBeforeExpiryDays: 3 },
  tasks: { dailyTaskLimit: 10, sessionTimeoutMinutes: 30, allowRetryAfterRejection: false },
  support: {
    whatsappUrl: '', botimUrl: '', maxOpenTickets: 3,
    supportHours: 'Support hours: 10 AM to 8 PM (PKT)', responseTime: 'We usually reply within 24 hours',
  },
  team: { maskMemberContacts: true, siteUrl: 'http://localhost:5173' },
  rules: {
    payment: ['Payments are credited after admin verification.'],
    bonus: ['Bonuses expire after their duration ends.'],
    withdrawal: ['Minimum withdrawal amount is Rs. 500.', 'Withdrawals are processed within 1-3 business days.'],
    referral: ['Commission is released after the member verifies email and admin approves.'],
    task: ['Complete the full step before rating the store.', 'Write an honest review of at least 20 characters.'],
  },
  maintenance: { maintenanceMode: false, maintenanceMessage: '' },
  referral: { autoApproveClean: false, requireEmailVerification: true },
};

export async function getSection(key) {
  const doc = await Setting.findOne({ key });
  return { ...DEFAULT_SETTINGS[key], ...(doc?.value || {}) };
}

export async function getAll() {
  const out = {};
  for (const key of Object.keys(DEFAULT_SETTINGS)) out[key] = await getSection(key);
  return out;
}

export async function updateSection(key, value, adminId) {
  if (!DEFAULT_SETTINGS[key]) return null;
  const cur = await getSection(key);
  const next = { ...cur, ...value };
  await Setting.findOneAndUpdate({ key }, { value: next, updatedBy: adminId }, { upsert: true });
  return next;
}