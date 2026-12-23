/*
 * Centralized mock data for the mock mode (VITE_USE_MOCK=true).
 * No money/package/bonus values are hardcoded in components — they all
 * flow through the api/ layer, which returns this data when mock is on.
 */

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

const isoDaysFromNow = (offset) => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + offset)
  return d.toISOString().slice(0, 10)
}
const packageStart = isoDaysFromNow(-10)
const packageExpiry = isoDaysFromNow(20)

export const mockUser = {
  id: 'usr_001',
  name: 'Syed Zain',
  email: 'user@test.com',
  phone: '03001234567',
  role: 'user',
  avatar: null,
  emailVerified: true,
  createdAt: isoDaysFromNow(-365),
  joinedAt: isoDaysFromNow(-365),
  activePackageId: 'pkg_2',
  referralCode: 'AHSAN2025',
}

export const mockAdmin = {
  id: 'adm_001',
  name: 'Admin',
  email: 'admin@test.com',
  phone: '+92 300 0000000',
  role: 'admin',
  avatar: null,
  joinedAt: '2025-01-01',
  activePackageId: null,
  referralCode: 'ADMIN',
}

export const mockPackages = [
  { id: 'pkg_1', name: 'Plan 1', investment: 700, dailyEarning: 35, earnMin: 30, earnMax: 40, durationDays: 30 },
  { id: 'pkg_2', name: 'Plan 2', investment: 2000, dailyEarning: 100, earnMin: 100, earnMax: 200, durationDays: 30 },
  { id: 'pkg_3', name: 'Plan 3', investment: 3500, dailyEarning: 175, earnMin: 800, earnMax: 1200, durationDays: 30 },
  { id: 'pkg_4', name: 'Plan 4', investment: 6000, dailyEarning: 300, earnMin: 1500, earnMax: 2500, durationDays: 30 },
]

export const mockWallet = {
  currentBalance: 4250,
  approvedPayments: 1200,
  pendingPayments: 800,
  bonusAmount: 350,
  approvedTaskPayments: 2000,
  pendingTaskPayments: 800,
  referralCommission: 450,
  upgradeDaysLeft: 5,
  settings: {
    minWithdrawal: 500,
    processingTime: '1-3 business days',
  },
  paymentRules: [
    'Minimum withdrawal amount is Rs. 500.',
    'Withdrawals are processed within 1-3 business days.',
  ],
  packageExpiry: '2025-11-30',
  activePackage: {
    id: 'pkg_2',
    name: 'Plan 2',
    investment: 2000,
    dailyEarning: 100,
    startDate: packageStart,
    expiryDate: packageExpiry,
  },
  activeBonuses: [
    { id: 'ab_1', name: 'Referral Boost', amount: 250, daysLeft: 7, expired: false },
    { id: 'ab_2', name: 'Daily Streak', amount: 100, daysLeft: 3, expired: false },
  ],
  recentTransactions: [
    { id: 'tx_1', type: 'earning', amount: 100, status: 'credited', date: '2025-10-21' },
    { id: 'tx_2', type: 'withdrawal', amount: 1200, status: 'approved', date: '2025-10-19' },
    { id: 'tx_3', type: 'withdrawal', amount: 800, status: 'pending', date: '2025-10-22' },
    { id: 'tx_4', type: 'bonus', amount: 350, status: 'credited', date: '2025-10-10' },
    { id: 'tx_5', type: 'earning', amount: 75, status: 'credited', date: '2025-10-08' },
  ],
  rules: [
    'Minimum withdrawal amount is Rs. 500.',
    'Bonuses expire 30 days after being credited.',
    'Daily earnings depend on your active package plan.',
    'A package cannot be upgraded after the upgrade window closes.',
    'Reviews must be approved before earnings are credited.',
  ],
  withdrawals: [
    {
      id: 'wd_1',
      amount: 2400,
      status: 'completed',
      methodId: 'pm_1',
      method: 'JazzCash',
      accountNumber: '0300-1234567',
      requestedDate: '2025-10-18T14:15:00',
      requestId: 'WD-20251018-001',
      adminTransactionId: 'TXN-88421',
      proof: null,
      paidOn: '2025-10-18',
    },
    {
      id: 'wd_2',
      amount: 650,
      status: 'rejected',
      methodId: 'pm_1',
      method: 'JazzCash',
      accountNumber: '0300-1234567',
      requestedDate: '2025-10-16T10:20:00',
      requestId: 'WD-20251016-002',
      rejectReason: 'Account details could not be verified.',
    },
    {
      id: 'wd_3',
      amount: 800,
      status: 'pending',
      methodId: 'pm_1',
      method: 'JazzCash',
      accountNumber: '0300-1234567',
      requestedDate: '2025-10-22T09:30:00',
      requestId: 'WD-20251022-003',
    },
  ],
}

export const mockTasks = [
  {
    id: 'task_1',
    title: 'Review Store A',
    storeName: 'Store A',
    storeUrl: 'https://example.com/store-a',
    reward: 25,
    status: 'pending',
    createdAt: '2025-10-20',
    description: 'Visit the store, place a review and submit a screenshot.',
  },
  {
    id: 'task_2',
    title: 'Review Store B',
    storeName: 'Store B',
    storeUrl: 'https://example.com/store-b',
    reward: 30,
    status: 'approved',
    createdAt: '2025-10-18',
    description: 'Visit the store, place a review and submit a screenshot.',
  },
  {
    id: 'task_3',
    title: 'Review Store C',
    storeName: 'Store C',
    storeUrl: 'https://example.com/store-c',
    reward: 20,
    status: 'rejected',
    createdAt: '2025-10-15',
    description: 'Visit the store, place a review and submit a screenshot.',
  },
]

export const mockTaskPlatforms = [
  { id: 'amazon', name: 'Amazon', logo: null, theme: { from: '#073b9d', to: '#168df2' }, bannerImage: null, description: 'Review products and shopping experience on Amazon.', status: 'active', allowedPackageIds: ['pkg_1', 'pkg_2', 'pkg_3', 'pkg_4'], order: 1 },
  { id: 'shopify', name: 'Shopify', logo: null, theme: { from: '#06485a', to: '#168b9d' }, bannerImage: null, description: 'Review stores and products from Shopify platform.', status: 'coming_soon', allowedPackageIds: ['pkg_2', 'pkg_3', 'pkg_4'], order: 2 },
  { id: 'daraz', name: 'Daraz', logo: null, theme: { from: '#e8410b', to: '#ff8a00' }, bannerImage: null, description: 'Share your experience about products and services on Daraz.', status: 'coming_soon', allowedPackageIds: ['pkg_3', 'pkg_4'], order: 3 },
  { id: 'temu', name: 'Temu', logo: null, theme: { from: '#f4510b', to: '#ff9600' }, bannerImage: null, description: 'Review products and shopping experience on Temu.', status: 'coming_soon', allowedPackageIds: ['pkg_4'], order: 4 },
]

export const mockTaskOverview = {
  currentPackage: { packageId: 'pkg_1', status: 'active', expiryDate: isoDaysFromNow(20) },
  tasksToday: { left: 4, limit: 8 },
}

const storeProducts = (names) => names.map((name) => ({ name, image: null }))
const makeStore = (id, name, category, rating, reviewsCount, productsCount, description, bonus, todayStatus, type, products, verified = true) => ({ id, name, logo: null, logoBg: '#f3f6fb', verified, verifiedColor: '#f97316', category, rating, reviewsCount, productsCount, description, products: storeProducts(products), task: { id: `task_${id}`, type, payment: 50, bonus }, todayStatus })

export const mockTaskStores = {
  amazon: [
    makeStore('luxe-home', 'LuxeHome Store', 'Home & Kitchen', 4.2, '1,280', '500+', 'LuxeHome offers affordable home essentials, kitchen tools and storage items on Amazon.', 10, 'available', 'image', ['Storage jars', 'Kitchen tools', 'Food containers']),
    makeStore('pet-care', 'PetCare Store', 'Pet Supplies', 4.1, 960, '300+', 'PetCare offers quality pet supplies, food bowls, toys and grooming items on Amazon.', 0, 'pending', 'video', ['Pet bowl', 'Rope toy', 'Grooming brush']),
    makeStore('trendy-tech', 'TrendyTech Store', 'Electronics & Accessories', 4.3, '2,150', '1K+', 'TrendyTech offers useful tech accessories, mobile gadgets and daily use electronics on Amazon.', 15, 'approved', 'link', ['Phone stand', 'Charging cable', 'Wall charger']),
  ],
  daraz: [
    makeStore('amin-traders', 'Amin Traders', 'Home & Kitchen', 4.5, '34.2K', '100K+', 'Amin Traders offers a wide range of home & kitchen products, storage items and household essentials on Daraz.', 10, 'available', 'image', ['Storage jars', 'Food chopper', 'Kitchen rack']),
    makeStore('al-fatah', 'Al-Fatah Official Store', 'Groceries & Household', 4.4, '52.1K', '200K+', 'Al-Fatah Official Store offers groceries, household essentials, personal care items and more on Daraz.', 0, 'pending', 'video', ['Cooking oil', 'Laundry powder', 'Toothpaste']),
    makeStore('hum-mart', 'Hum Mart', 'Health & Beauty', 4.3, '18.6K', '50K+', 'Hum Mart offers original health, beauty and personal care products on Daraz.', 15, 'approved', 'link', ['Face cream', 'Body lotion', 'Shampoo']),
  ],
  shopify: [
    makeStore('luminest', 'LumiNest', 'Home Decor & Lifestyle', 4.3, 420, '250+', 'LumiNest offers modern home decor, wall art and stylish accessories for a cozy living space.', 10, 'available', 'image', ['Flower vase', 'Wall art', 'Table lamp']),
    makeStore('glowkart', 'GlowKart', 'Beauty & Skincare', 4.1, 680, '500+', 'GlowKart offers skincare and personal care products to help you look and feel your best.', 0, 'pending', 'video', ['Face serum', 'Face cream', 'Face roller']),
    makeStore('pawify', 'Pawify', 'Pet Supplies', 4.4, 310, '400+', 'Pawify offers pet food, toys, grooming essentials and accessories for your lovely pets.', 15, 'approved', 'link', ['Pet bowl', 'Rope toy', 'Pet brush']),
  ],
  temu: [
    makeStore('baseus', 'Baseus Official Store', 'Consumer Electronics', 4.8, '118.6K', '1M+', 'Baseus offers high-quality mobile accessories, chargers, cables, power banks and more on Temu.', 10, 'available', 'image', ['USB charger', 'Charging cables', 'Car mount']),
    makeStore('miniso', 'MINISO Official Store', 'Home & Lifestyle', 4.7, '92.4K', '500K+', 'MINISO offers affordable lifestyle products, home organization, beauty items, stationery and more on Temu.', 0, 'pending', 'video', ['Water bottle', 'Mini fan', 'Storage drawer']),
    makeStore('ugreen', 'UGREEN Official Store', 'Electronics & Accessories', 4.8, '76.3K', '600K+', 'UGREEN offers reliable charging accessories, cables, hubs, adapters and other tech products on Temu.', 15, 'approved', 'link', ['USB charger', 'Charging cables', 'USB hub']),
  ],
}

export const mockTransactions = [
  { id: 'tx_1', type: 'earning', amount: 100, status: 'credited', date: '2025-10-21' },
  { id: 'tx_2', type: 'withdrawal', amount: 1200, status: 'approved', date: '2025-10-19' },
  { id: 'tx_3', type: 'withdrawal', amount: 800, status: 'pending', date: '2025-10-22' },
  { id: 'tx_4', type: 'bonus', amount: 350, status: 'credited', date: '2025-10-10' },
]

export const mockBonuses = [
  { id: 'bn_1', title: 'Signup Bonus', amount: 100, status: 'credited', date: '2025-09-01' },
  { id: 'bn_2', title: 'Referral Bonus', amount: 250, status: 'pending', date: '2025-10-05' },
]

export const mockReviews = [
  { id: 'rv_1', storeName: 'Store A', rating: 5, status: 'approved', date: '2025-10-20' },
  { id: 'rv_2', storeName: 'Store B', rating: 4, status: 'awaiting_approval', date: '2025-10-18' },
]

const teamDate = (offset) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString()
}

const mockTeamMembers = [
  ['Ahmed Raza', 'ahmed.raza123@gmail.com', '03011234567', 1, 'credited', 400, -14],
  ['Ali Khan', 'alikhan45@gmail.com', '03229876543', 1, 'credited', 350, -15],
  ['Bilal Hussain', 'bilalh786@gmail.com', '03005551234', 1, 'pending', 250, -16],
  ['Hassan Ali', 'hassanali22@gmail.com', '03456789012', 1, 'awaiting_approval', 180, -17],
  ['Usman Malik', 'usmanmalik99@gmail.com', '03114455667', 1, 'credited', 300, -18],
  ['Fahad Sheikh', 'fahadsheikh12@gmail.com', '03331122334', 1, 'rejected', 0, -19],
  ['Zeeshan Ahmed', 'zeeshan.ahmed@gmail.com', '03219988776', 1, 'credited', 275, -20],
  ['Hamza Khan', 'hamzakhans6@gmail.com', '03097766554', 1, 'pending', 150, -21],
  ['Ibrahim Shah', 'ibrahimshah11@gmail.com', '03156677889', 1, 'credited', 225, -22],
  ['Talha Naveed', 'talhanaveed99@gmail.com', '03085544332', 1, 'credited', 200, -23],
  ['Sana Tariq', 'sanatariq88@gmail.com', '03021239876', 2, 'credited', 175, -24],
  ['Maryam Noor', 'maryam.noor77@gmail.com', '03341239876', 2, 'awaiting_approval', 125, -25],
  ['Usman Siddiqui', 'usman.siddiqui@gmail.com', '03121234567', 2, 'pending', 100, -26],
  ['Ayesha Noor', 'ayesha.noor66@gmail.com', '03451234567', 3, 'credited', 75, -27],
  ['Hamza Aslam', 'hamza.aslam55@gmail.com', '03061234567', 3, 'rejected', 0, -28],
].map(([name, email, phone, level, status, commission, offset], index) => ({ id: `tm_${index + 1}`, name, email, phone, level, status, commission, joinedAt: teamDate(offset) }))

const totalEarned = mockTeamMembers.filter((member) => member.status === 'credited').reduce((sum, member) => sum + member.commission, 0)
const pendingCommission = mockTeamMembers.filter((member) => member.status === 'pending' || member.status === 'awaiting_approval').reduce((sum, member) => sum + member.commission, 0)

export const mockTeam = {
  stats: { totalReferrals: mockTeamMembers.filter((member) => member.level === 1).length, teamMembers: mockTeamMembers.length, level: 3, nextLevelAt: 20, referralsToNextLevel: 5, totalEarned, pendingCommission },
  settings: { siteUrl: 'https://storesreviewer.com', maskMemberContacts: true },
  members: mockTeamMembers,
  rules: ['Level 1 members earn commission from completed and approved tasks.', 'Commission depends on the member package and activity.', 'Commission is released after the member verifies email and admin approves.', 'Higher referral levels unlock additional team benefits.'],
}

export const mockPaymentMethods = [
  { id: 'pm_1', name: 'JazzCash', logo: 'JC', active: true, receivingAccountTitle: 'StoresReviewer', receivingAccountNumber: '0300-1234567' },
  { id: 'pm_2', name: 'EasyPaisa', logo: 'EP', active: true, receivingAccountTitle: 'StoresReviewer', receivingAccountNumber: '0301-7654321' },
]

export const mockUserPaymentAccounts = [
  { id: 'upa_1', methodId: 'pm_1', accountTitle: 'Syed Zain', accountNumber: '0300-1234567' },
]

export const mockPaymentRequests = []

const supportDate = (offset, withTime = false) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return withTime ? date.toISOString() : date.toISOString().slice(0, 10)
}

export const mockSupportSettings = {
  whatsappUrl: 'https://wa.me/923001234567',
  botimUrl: 'https://botim.me/storesreviewer',
  maxOpenTickets: 3,
  supportHours: 'Support hours: 10 AM to 8 PM (PKT)',
  responseTime: 'We usually reply within 24 hours',
}

export const mockSupportTickets = [
  {
    id: 'tk_1',
    ticketNo: 'SR-1001',
    userId: 'usr_001',
    category: 'Withdrawal',
    subject: 'Withdrawal not received',
    status: 'open',
    createdAt: supportDate(-2, true),
    reference: 'WD-20251018-001',
    internalNotes: [],
    messages: [
      { id: 'msg_1', sender: 'user', text: 'My approved withdrawal has not arrived yet. Please check the status.', image: null, createdAt: supportDate(-2, true) },
      { id: 'msg_2', sender: 'admin', text: 'Thanks for contacting us. We are checking this with the payment team.', image: null, createdAt: supportDate(-1, true) },
    ],
  },
  {
    id: 'tk_2',
    ticketNo: 'SR-1002',
    userId: 'usr_002',
    category: 'Package',
    subject: 'Package activation help',
    status: 'in_progress',
    createdAt: supportDate(-5, true),
    assignedAdmin: { id: 'adm_002', name: 'Fatima Sheikh' },
    reference: 'tx_4',
    internalNotes: [],
    messages: [
      { id: 'msg_3', sender: 'user', text: 'I submitted my payment proof and need help with activation.', image: null, createdAt: supportDate(-5, true) },
      { id: 'msg_4', sender: 'admin', text: 'Your proof is being reviewed. We will update you shortly.', image: null, createdAt: supportDate(-4, true) },
    ],
  },
  {
    id: 'tk_3',
    ticketNo: 'SR-1003',
    userId: 'usr_003',
    category: 'Task',
    subject: 'Task review clarification',
    status: 'resolved',
    createdAt: supportDate(-9, true),
    assignedAdmin: { id: 'adm_001', name: 'Admin' },
    reference: 'rv_1',
    internalNotes: [],
    messages: [
      { id: 'msg_5', sender: 'user', text: 'Could you clarify why my task was rejected?', image: null, createdAt: supportDate(-9, true) },
      { id: 'msg_6', sender: 'admin', text: 'The submitted screenshot did not show the completed review. This has now been explained in your task.', image: null, createdAt: supportDate(-8, true) },
    ],
  },
  {
    id: 'tk_4',
    ticketNo: 'SR-1004',
    userId: 'usr_004',
    category: 'Payment',
    subject: 'Payment reference question',
    status: 'closed',
    createdAt: supportDate(-14, true),
    reference: 'TXN-88421',
    internalNotes: [],
    messages: [
      { id: 'msg_7', sender: 'user', text: 'I wanted to confirm which reference number to use.', image: null, createdAt: supportDate(-14, true) },
      { id: 'msg_8', sender: 'admin', text: 'Use the transaction ID shown in your payment receipt.', image: null, createdAt: supportDate(-13, true) },
    ],
  },
]

const notificationTime = (hoursAgo) => new Date(Date.now() - hoursAgo * 3600000).toISOString()

export const mockNotifications = [
  { id: 'nt_1', type: 'payment_approved', category: 'payments', title: 'Payment approved', message: 'Your package payment has been approved and your package is active.', createdAt: notificationTime(1), read: false },
  { id: 'nt_2', type: 'payment_rejected', category: 'payments', title: 'Payment rejected', message: 'Your payment was rejected. Reason: The receipt could not be verified.', reason: 'The receipt could not be verified.', createdAt: notificationTime(3), read: false },
  { id: 'nt_3', type: 'withdrawal_approved', category: 'payments', title: 'Withdrawal approved', message: 'Your withdrawal of Rs. 1,200 has been approved.', createdAt: notificationTime(6), read: true },
  { id: 'nt_4', type: 'withdrawal_rejected', category: 'payments', title: 'Withdrawal rejected', message: 'Your withdrawal was rejected and the amount has returned to your balance.', createdAt: notificationTime(9), read: false },
  { id: 'nt_5', type: 'package_activated', category: 'payments', title: 'Package activated', message: 'Your Starter package is now active. You can begin completing tasks.', createdAt: notificationTime(25), read: true },
  { id: 'nt_6', type: 'package_rejected', category: 'payments', title: 'Package payment rejected', message: 'Your package payment needs attention before activation.', createdAt: notificationTime(30), read: true },
  { id: 'nt_7', type: 'package_expiring', category: 'payments', title: 'Package expiring soon', message: 'Your current package expires in 3 days.', createdAt: notificationTime(38), read: false },
  { id: 'nt_8', type: 'bonus_credited', category: 'bonuses', title: 'Bonus credited', message: 'A Rs. 100 signup bonus has been added to your wallet.', createdAt: notificationTime(44), read: true },
  { id: 'nt_9', type: 'bonus_expired', category: 'bonuses', title: 'Bonus expired', message: "Your bonus 'Welcome Bonus' has expired.", createdAt: notificationTime(50), read: false },
  { id: 'nt_10', type: 'bonus_expiring', category: 'bonuses', title: 'Bonus expiring soon', message: 'Your referral bonus expires in 24 hours.', createdAt: notificationTime(56), read: true },
  { id: 'nt_11', type: 'referral_pending', category: 'referrals', title: 'Referral pending', message: 'A new referral joined through your link and is pending verification.', createdAt: notificationTime(72), read: true },
  { id: 'nt_12', type: 'referral_credited', category: 'referrals', title: 'Referral bonus credited', message: 'Your referral commission has been added to your wallet.', createdAt: notificationTime(82), read: true },
  { id: 'nt_13', type: 'referral_rejected', category: 'referrals', title: 'Referral rejected', message: 'A referral could not be verified and did not qualify for commission.', createdAt: notificationTime(96), read: true },
  { id: 'nt_14', type: 'ticket_reply', category: 'support', title: 'Support replied', message: 'Our support team replied to your withdrawal question.', ticketId: 'tk_1', createdAt: notificationTime(120), read: false },
]

export { delay }
