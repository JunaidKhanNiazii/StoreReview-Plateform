import api from '../axios.js'

export const dashboardApi = {
  getDashboard: async () => {
    const { data } = await api.get('/admin/dashboard')
    const trend = { direction: 'flat', label: '' }
    const wrap = (value) => ({ value, trend })
    const s = data.stats
    return {
      ...data,
      stats: {
        totalUsers: wrap(s.totalUsers),
        activePackages: wrap(s.activePackages),
        todayTaskEarnings: wrap(s.todayTaskEarnings),
        todayWithdrawals: wrap(s.todayWithdrawals),
        walletLiability: wrap(s.walletLiability),
      },
      activity: (data.activity || []).map((a) => ({
        id: a.id, actor: a.who, action: `${a.action}${a.entityLabel ? ` (${a.entityLabel})` : ''}`, createdAt: a.createdAt,
      })),
    }
  },

  getPendingCounts: async () => {
    const { data } = await api.get('/admin/pending-counts')
    return data // { taskSubmissions, packageRequests, withdrawals, referralApprovals }
  },
}

export default dashboardApi