import { mockUser, mockWallet, mockTransactions, mockPaymentRequests } from './mockData.js'
import { requests as packageRequests } from './admin/packageRequests.api.js'
import { withdrawals as withdrawalList } from './admin/withdrawals.api.js'

export async function resetMockSession() {
  const { buildRequests } = await import('./admin/packageRequests.api.js')
  const { buildWithdrawals } = await import('./admin/withdrawals.api.js')

  const freshRequests = buildRequests()
  packageRequests.splice(0, packageRequests.length, ...freshRequests)

  const freshWithdrawals = buildWithdrawals()
  freshWithdrawals[0] = { ...freshWithdrawals[0], id: 'wd_1', requestId: 'WD-20251018-001', adminTransactionId: 'TXN-88421', amount: 2400, status: 'completed', user: { id: 'usr_001', name: 'Syed Zain', email: 'user@test.com' } }
  freshWithdrawals[1] = { ...freshWithdrawals[1], id: 'wd_2', requestId: 'WD-20251016-002', amount: 650, status: 'rejected', user: { id: 'usr_001', name: 'Syed Zain', email: 'user@test.com' } }
  freshWithdrawals[2] = { ...freshWithdrawals[2], id: 'wd_3', requestId: 'WD-20251022-003', amount: 800, status: 'pending', user: { id: 'usr_001', name: 'Syed Zain', email: 'user@test.com' } }
  withdrawalList.splice(0, withdrawalList.length, ...freshWithdrawals)

  mockUser.activePackageId = 'pkg_2'
  mockWallet.currentBalance = 4250
  mockWallet.pendingWithdrawal = undefined
  mockWallet.activePackage = {
    id: 'pkg_2',
    name: 'Plan 2',
    investment: 2000,
    dailyEarning: 100,
    startDate: new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10),
    expiryDate: new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10),
  }
  mockWallet.packageExpiry = mockWallet.activePackage.expiryDate
  mockWallet.withdrawals = mockWallet.withdrawals.filter((w) =>
    ['wd_1', 'wd_2', 'wd_3'].includes(w.id)
  )

  mockPaymentRequests.length = 0

  mockTransactions.length = 0
  mockTransactions.push(
    { id: 'tx_1', type: 'earning', amount: 100, status: 'credited', date: '2025-10-21' },
    { id: 'tx_2', type: 'withdrawal', amount: 1200, status: 'approved', date: '2025-10-19' },
    { id: 'tx_3', type: 'withdrawal', amount: 800, status: 'pending', date: '2025-10-22' },
    { id: 'tx_4', type: 'bonus', amount: 350, status: 'credited', date: '2025-10-10' },
  )
}
