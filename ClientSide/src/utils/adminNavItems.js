import {
  BarChart3,
  ClipboardList,
  CreditCard,
  FileCheck,
  Gift,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  Package,
  PackageCheck,
  ReceiptText,
  ScrollText,
  Settings,
  Share2,
  Store,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react'

export const adminNavGroups = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Catalog',
    items: [
      { to: '/admin/packages', label: 'Packages', icon: Package },
      { to: '/admin/platforms', label: 'Platforms', icon: Layers },
      { to: '/admin/stores', label: 'Stores', icon: Store },
      { to: '/admin/tasks', label: 'Tasks', icon: ClipboardList },
    ],
  },
  {
    label: 'Approvals',
    items: [
      { to: '/admin/submissions', label: 'Task Submissions', icon: FileCheck, pendingKey: 'taskSubmissions' },
      { to: '/admin/package-requests', label: 'Package Requests', icon: PackageCheck, pendingKey: 'packageRequests' },
      { to: '/admin/withdrawals', label: 'Withdrawals', icon: Wallet, pendingKey: 'withdrawals' },
      { to: '/admin/referral-approvals', label: 'Referral Approvals', icon: UserCheck, pendingKey: 'referralApprovals' },
    ],
  },
  {
    label: 'Rewards',
    items: [
      { to: '/admin/bonuses', label: 'Bonuses', icon: Gift },
      { to: '/admin/referral-rules', label: 'Referral Rules', icon: Share2 },
      { to: '/admin/transactions', label: 'Transactions', icon: ReceiptText },
    ],
  },
  {
    label: 'Users & Support',
    items: [
      { to: '/admin/users', label: 'Users', icon: Users },
      { to: '/admin/tickets', label: 'Support Tickets', icon: LifeBuoy },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/payment-methods', label: 'Payment Methods', icon: CreditCard },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
      { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
]

export const adminNavItems = adminNavGroups.flatMap((group) => group.items)

export function getAdminPageTitle(pathname) {
  const match = adminNavItems
    .filter((item) => pathname === item.to || (item.to !== '/admin' && pathname.startsWith(`${item.to}/`)))
    .sort((a, b) => b.to.length - a.to.length)[0]
  return match?.label || 'Admin'
}
