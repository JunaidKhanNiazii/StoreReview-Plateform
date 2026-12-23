import { z } from 'zod';

const id = z.string().length(24);
export const reasonSchema = z.object({ reason: z.string().trim().min(5, 'Reason must be at least 5 characters').max(300) });
export const markPaidSchema = z.object({
  transactionId: z.string().trim().min(3).max(60),
  proofUrl: z.string().url(),
  note: z.string().trim().max(300).optional(),
});
export const bulkSchema = z.object({ ids: z.array(id).min(1).max(100) });
export const bulkRejectSchema = bulkSchema.extend({ reason: reasonSchema.shape.reason });
export const listQuery = z.object({
  status: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const userListQuery = z.object({
  search: z.string().trim().optional(),
  tab: z.enum(['all', 'active', 'blocked', 'unverified', 'active_package', 'expired_package']).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});
export const adjustSchema = z.object({
  direction: z.enum(['credit', 'debit']),
  amount: z.number().int().positive(),
  reason: z.string().trim().min(10, 'Reason must be at least 10 characters').max(300),
});

export const txListQuery = z.object({
  search: z.string().trim().optional(),
  type: z.string().optional(),
  direction: z.enum(['credit', 'debit']).optional(),
  status: z.enum(['pending', 'credited', 'completed', 'rejected', 'reversed']).optional(),
  amountMin: z.coerce.number().int().min(0).optional(),
  amountMax: z.coerce.number().int().min(0).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  sortKey: z.enum(['createdAt', 'amount']).default('createdAt'),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(15),
});
export const reversalSchema = z.object({
  reason: z.string().trim().min(10, 'Reason must be at least 10 characters').max(300),
});

const oid = z.string().length(24);
const rs = z.number().int().min(0);

export const packageSchema = z.object({
  name: z.string().trim().min(2).max(40),
  tier: z.enum(['bronze', 'silver', 'gold', 'purple']),
  investment: rs.min(1),
  dailyEarning: rs,
  earnMin: rs,
  earnMax: rs,
  dailyTaskLimit: z.number().int().min(0),
  durationDays: z.number().int().min(1),
  expiryMode: z.enum(['from_activation', 'fixed']).default('from_activation'),
  fixedExpiryDate: z.string().nullable().optional(),
  upgradePriceMode: z.enum(['full', 'difference']).default('difference'),
  features: z.array(z.string().trim().min(1).max(80)).max(10).default([]),
  allowedPlatformIds: z.array(oid).default([]),
  displayOrder: z.number().int().min(0).default(0),
  status: z.enum(['active', 'inactive']).default('active'),
}).refine((d) => d.earnMax >= d.earnMin, { message: 'earnMax must be >= earnMin', path: ['earnMax'] });

export const platformSchema = z.object({
  name: z.string().trim().min(2).max(40),
  logo: z.string().url().nullable().optional(),
  bannerImage: z.string().url().nullable().optional(),
  theme: z.object({
    from: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    to: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }).default({ from: '#073b9d', to: '#168df2' }),
  description: z.string().trim().max(200).default(''),
  status: z.enum(['active', 'coming_soon', 'inactive']).default('coming_soon'),
  allowedPackageIds: z.array(oid).default([]),
  order: z.number().int().min(0).default(0),
});

export const statusSchema = z.object({ status: z.string() });
export const reorderSchema = z.object({ direction: z.enum(['up', 'down']) });

export const storeSchema = z.object({
  platform: oid,
  name: z.string().trim().min(2).max(60),
  logo: z.string().url().nullable().optional(),
  logoBg: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#f3f6fb'),
  verified: z.boolean().default(false),
  verifiedColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#2563eb'),
  category: z.string().trim().max(60).default(''),
  description: z.string().trim().max(200).default(''),
  rating: z.number().min(0).max(5).default(0),
  reviewsCount: z.string().trim().max(20).default('0'),
  productsCount: z.string().trim().max(20).default('0'),
  products: z.array(z.object({ name: z.string().max(60).optional(), image: z.string().url().nullable().optional() })).max(3).default([]),
  displayOrder: z.number().int().min(0).default(0),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const taskSchema = z.object({
  store: oid,
  title: z.string().trim().min(3).max(100),
  instructions: z.string().trim().max(500).default(''),
  type: z.enum(['image', 'video', 'link']),
  status: z.enum(['draft', 'active', 'inactive']).default('draft'),
  imageUrls: z.array(z.string().url()).max(10).default([]),
  videoUrl: z.string().url().optional(),
  videoDuration: z.number().int().min(1).optional(),
  linkUrl: z.string().url().refine((u) => u.startsWith('https://'), 'Link must be https').optional(),
  linkTitle: z.string().trim().max(80).optional(),
  payment: rs.min(1),
  perPackagePayment: z.record(z.string(), rs).default({}),
  bonusEnabled: z.boolean().default(false),
  bonusAmount: rs.default(0),
  bonusEligibility: z.enum(['always', 'after_n_tasks', 'date_range']).default('always'),
  bonusAfterN: z.number().int().min(0).default(0),
  bonusStartDate: z.string().nullable().optional(),
  bonusEndDate: z.string().nullable().optional(),
  bonusMaxTotal: z.number().int().min(0).nullable().optional(),
  verificationRequired: z.boolean().default(true),
  minViewSeconds: z.number().int().min(0).default(10),
  minAwaySeconds: z.number().int().min(0).default(15),
  minReviewChars: z.number().int().min(0).default(20),
  allowRetry: z.boolean().default(false),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
}).superRefine((d, ctx) => {
  const need = (ok, path, message) => { if (!ok) ctx.addIssue({ code: 'custom', path: [path], message }); };
  if (d.type === 'image') need(d.imageUrls.length > 0, 'imageUrls', 'At least one image is required');
  if (d.type === 'video') { need(!!d.videoUrl, 'videoUrl', 'Video URL is required'); need(!!d.videoDuration, 'videoDuration', 'Video duration is required'); }
  if (d.type === 'link') need(!!d.linkUrl, 'linkUrl', 'Link URL is required');
  if (d.bonusEnabled) need(d.bonusAmount > 0, 'bonusAmount', 'Bonus amount must be greater than 0');
});

export const bulkStatusSchema = z.object({
  ids: z.array(oid).min(1).max(100),
  status: z.string(),
});

export const storeListQuery = z.object({
  search: z.string().trim().optional(),
  platform: z.string().optional(),
  status: z.string().optional(),
});
export const taskListQuery = storeListQuery.extend({
  store: z.string().optional(),
  type: z.enum(['image', 'video', 'link']).optional(),
});

export const methodSchema = z.object({
  name: z.string().trim().min(2).max(30),
  logo: z.string().max(2).default(''),
  logoImage: z.string().url().nullable().optional(),
  receivingAccountTitle: z.string().trim().min(3).max(60),
  receivingAccountNumber: z.string().regex(/^03\d{9}$/, 'Account number must be 03XXXXXXXXX'),
  instructions: z.string().trim().max(300).default(''),
  status: z.enum(['active', 'inactive']).default('active'),
  order: z.number().int().min(0).default(0),
  reason: z.string().trim().min(5).max(300).optional(),
});

const url = z.string().refine((u) => u === '' || u.startsWith('https://'), 'URL must be https or empty');
const intNN = z.number().int().min(0);
export const settingsSchemas = {
  withdrawals: z.object({
    minWithdrawal: intNN.min(1), maxPerRequest: intNN.nullable(), withdrawalFee: intNN,
    feeType: z.enum(['fixed', 'percent']), processingTime: z.string().max(60),
    withdrawalWindow: z.string().max(80), approvalTimeText: z.string().max(40),
    }).partial().refine((d) => d.feeType !== 'percent' || (d.withdrawalFee ?? 0) <= 100,
    { message: 'Percent must be 0-100', path: ['withdrawalFee'] }),
  packages: z.object({
    upgradeWindowDays: intNN, allowRenewalAfterExpiry: z.boolean(), notifyBeforeExpiryDays: intNN,
  }).partial(),
  tasks: z.object({
    dailyTaskLimit: intNN, sessionTimeoutMinutes: intNN.min(1), allowRetryAfterRejection: z.boolean(),
  }).partial(),
  support: z.object({
    whatsappUrl: url, botimUrl: url, maxOpenTickets: intNN.min(1),
    supportHours: z.string().max(100), responseTime: z.string().max(100),
  }).partial(),
  team: z.object({ maskMemberContacts: z.boolean(), siteUrl: z.string().url() }).partial(),
  rules: z.object({
    payment: z.array(z.string().max(200)), bonus: z.array(z.string().max(200)),
    withdrawal: z.array(z.string().max(200)), referral: z.array(z.string().max(200)),
    task: z.array(z.string().max(200)),
  }).partial(),
  maintenance: z.object({ maintenanceMode: z.boolean(), maintenanceMessage: z.string().max(200) }).partial(),
  referral: z.object({ autoApproveClean: z.boolean(), requireEmailVerification: z.boolean() }).partial(),
};

export const bonusSchema = z.object({
  name: z.string().trim().min(3).max(60),
  description: z.string().trim().max(200).default(''),
  amount: z.number().int().min(1),
  type: z.enum(['fixed', 'task_based']),
  package: z.string().length(24).nullable().optional(),
  startDate: z.string().min(8),
  endDate: z.string().min(8),
  durationDays: z.number().int().min(1),
  requiredTasks: z.number().int().min(0).default(0),
  maxTotalPayout: z.number().int().min(1).nullable().optional(),
  maxPerUser: z.number().int().min(1).default(1),
  status: z.enum(['active', 'inactive']).default('active'),
}).superRefine((d, ctx) => {
  if (new Date(d.endDate) <= new Date(d.startDate)) {
    ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'End date must be after start date' });
  }
  if (d.type === 'task_based' && d.requiredTasks < 1) {
    ctx.addIssue({ code: 'custom', path: ['requiredTasks'], message: 'Task-based bonus needs at least 1 eligible task' });
  }
});
export const bonusListQuery = z.object({
  tab: z.enum(['all', 'active', 'scheduled', 'expired', 'inactive']).default('all'),
  type: z.enum(['fixed', 'task_based']).optional(),
  package: z.string().optional(),
  search: z.string().trim().optional(),
});

export const referralRulesSchema = z.object({
  levels: z.number().int().min(1).max(5),
  cells: z.array(z.object({
    level: z.number().int().min(1).max(5),
    package: z.string().length(24),
    amount: z.number().int().min(0),
  })).min(1),
  note: z.string().trim().max(200).optional(),
}).superRefine((d, ctx) => {
  if (d.cells.some((c) => c.level > d.levels)) {
    ctx.addIssue({ code: 'custom', path: ['cells'], message: 'A cell level is above the number of levels' });
  }
});

export const ticketListQuery = z.object({
  tab: z.enum(['all', 'open', 'in_progress', 'resolved', 'closed']).default('all'),
  search: z.string().trim().optional(),
  category: z.string().optional(),
  assigned: z.enum(['me', 'unassigned']).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(15),
});
export const ticketReplySchema = z.object({
  message: z.string().trim().min(1).max(1000),
  image: z.string().url().nullable().optional(),
  resolve: z.boolean().default(false),
});
export const ticketStatusSchema = z.object({ status: z.enum(['open', 'in_progress', 'resolved', 'closed']) });
export const noteSchema = z.object({ note: z.string().trim().min(1).max(500) });
export const cannedSchema = z.object({
  title: z.string().trim().min(2).max(60),
  body: z.string().trim().min(2).max(1000),
});

export const auditListQuery = z.object({
  search: z.string().trim().optional(),
  actionType: z.string().optional(),
  entityType: z.string().optional(),
  admin: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(15),
});

export const reportQuery = z.object({
  preset: z.enum(['today', '7d', '30d', 'month', 'custom']).default('7d'),
  from: z.string().optional(),
  to: z.string().optional(),
});

export const accountSchema = z.object({
  name: z.string().trim().min(3).max(50),
  phone: z.string().regex(/^03\d{9}$/, 'Phone must be 03XXXXXXXXX').optional().or(z.literal('')),
  avatar: z.string().url().nullable().optional(),
});
export const adminPasswordSchema = z.object({
  current: z.string().min(1),
  next: z.string().min(8).regex(/[A-Za-z]/, 'Must include a letter').regex(/\d/, 'Must include a number'),
});