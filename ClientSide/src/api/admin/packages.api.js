import api from '../axios.js'
import { call } from './_util.js'

const TIERS = ['bronze', 'silver', 'gold', 'purple']
export let auditLog = []

const body = (i) => ({
  name: String(i.name || '').trim(),
  tier: TIERS.includes(i.tier) ? i.tier : 'bronze',
  investment: Number(i.investment) || 0,
  dailyEarning: Number(i.dailyEarning) || 0,
  earnMin: Number(i.earnMin) || 0,
  earnMax: Number(i.earnMax) || 0,
  dailyTaskLimit: Number(i.dailyTaskLimit) || 0,
  durationDays: Number(i.durationDays) || 30,
  expiryMode: i.expiryMode === 'fixed' ? 'fixed' : 'from_activation',
  fixedExpiryDate: i.expiryMode === 'fixed' ? i.fixedExpiryDate || null : null,
  upgradePriceMode: i.upgradePriceMode === 'difference' ? 'difference' : 'full',
  features: (i.features || []).filter(Boolean).map(String),
  allowedPlatformIds: (i.allowedPlatformIds || []).map(String),
  displayOrder: Number(i.displayOrder) || 0,
  status: i.status === 'inactive' ? 'inactive' : 'active',
})

export const packagesApi = {
  TIERS,
  list: () => call(api.get('/admin/packages'), 'Unable to load packages'),
  get: (id) => call(api.get(`/admin/packages/${id}`), 'Unable to load package'),
  create: (input) => call(api.post('/admin/packages', body(input)), 'Unable to create package'),
  update: (id, input) => call(api.put(`/admin/packages/${id}`, body(input)), 'Unable to update package'),
  setStatus: (id, status) => call(api.patch(`/admin/packages/${id}/status`, { status }), 'Unable to change status'),
  auditLog: async () => [],
}

export default packagesApi