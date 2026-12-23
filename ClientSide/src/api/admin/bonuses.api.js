import api from '../axios.js'
import { call, day } from './_util.js'

export let auditLog = []
// Form ke dropdown ke liye (agar page in names ko import karta hai)
export const PACKAGE_NAMES = ['All packages', 'Package 1', 'Package 2', 'Package 3', 'Package 4']
export const PACKAGE_BY_NAME = {}

const map = (b) => ({
  ...b,
  package: b.package?.name || 'All packages',
  startDate: day(b.startDate),
  endDate: day(b.endDate),
  maxLimit: { totalPayout: b.maxTotalPayout ?? null, perUser: b.maxPerUser ?? null },
  grantedCount: b.grantedCount || 0,
  totalPaid: b.totalPaid || 0,
})

const packageId = async (name) => {
  if (!name || name === 'All packages') return null
  const { data } = await api.get('/admin/packages')
  return data.find((p) => p.name === name)?.id || null
}

const body = async (v) => ({
  name: String(v.name || '').trim(),
  description: v.description || '',
  amount: Number(v.amount),
  type: v.type,
  package: await packageId(v.package),
  startDate: v.startDate,
  endDate: v.endDate,
  durationDays: Number(v.durationDays),
  requiredTasks: Number(v.requiredTasks) || 0,
  maxTotalPayout: v.maxLimit?.totalPayout ? Number(v.maxLimit.totalPayout) : null,
  maxPerUser: v.maxLimit?.perUser ? Number(v.maxLimit.perUser) : 1,
  status: v.status === 'active' ? 'active' : 'inactive',
})

const grantsMap = (g) => ({
  id: g.id,
  bonusId: g.bonus,
  userId: g.user?.id,
  userName: g.user?.name || '',
  date: g.grantedAt,
  amount: g.amount,
  status: g.status,
  expiresAt: g.expiresAt,
})

export const bonusesApi = {
  list: async () => {
    const data = await call(api.get('/admin/bonuses'), 'Unable to load bonuses')
    return (data.rows || []).map(map)
  },
  get: async (id) => map(await call(api.get(`/admin/bonuses/${id}`), 'Unable to load bonus')),
  create: async (v) => map(await call(api.post('/admin/bonuses', await body(v)), 'Unable to create bonus')),
  update: async (id, v) => map(await call(api.put(`/admin/bonuses/${id}`, await body(v)), 'Unable to update bonus')),
  duplicate: async (id) => map(await call(api.post(`/admin/bonuses/${id}/duplicate`), 'Unable to duplicate')),
  setStatus: async (id, status) => map(await call(api.patch(`/admin/bonuses/${id}/status`, { status }), 'Unable to change status')),
  getGrants: async (id) => {
    const d = await call(api.get(`/admin/bonuses/${id}/grants`), 'Unable to load grants')
    return { bonus: map(d.bonus), grants: (d.grants || []).map(grantsMap), totalPaid: d.totalPaid }
  },
  revoke: async (id, grantId, reason) => {
    await call(api.post(`/admin/bonuses/${id}/grants/${grantId}/revoke`, { reason }), 'Unable to revoke')
    return bonusesApi.getGrants(id)
  },
  auditLog: async () => [],
}

export default bonusesApi