import api from '../axios.js'
import { call } from './_util.js'

const PRESETS = {
  today: { days: 0, label: 'Today' },
  '7d': { days: 7, label: 'Last 7 days' },
  '30d': { days: 30, label: 'Last 30 days' },
  month: { days: null, label: 'This month' },
  custom: { days: null, label: 'Custom' },
}
const formatCurrency = (amount) => `Rs. ${Number(amount || 0).toLocaleString()}`

const params = (r = {}) => ({
  preset: r.preset || '7d',
  ...(r.preset === 'custom' ? { from: r.custom?.from, to: r.custom?.to } : {}),
})
const get = async (path, range) => {
  const d = await call(api.get(`/admin/reports/${path}`, { params: params(range) }), 'Unable to load report')
  return { rows: [], ...d }
}

export const reportsApi = {
  getEarningsReport: (r) => get('earnings', r),
  getWithdrawalsReport: (r) => get('withdrawals', r),
  getBonusReport: (r) => get('bonuses', r),
  getReferralReport: (r) => get('referrals', r),
  getUserGrowth: (r) => get('users', r),
  getPackageSalesReport: async (r) => {
    const d = await get('packages', r)
    // backend payoutRatio percent (30) deta hai, frontend fraction (0.3) maangta tha
    return { ...d, profitCheck: { ...d.profitCheck, payoutRatio: (d.profitCheck?.payoutRatio || 0) / 100 } }
  },
}

export { PRESETS, formatCurrency }
export default reportsApi