import api from '../axios.js'
import { clean, call } from './_util.js'

export let auditLog = []
let platformCache = []

const loadPlatforms = async () => {
  try {
    const { data } = await api.get('/admin/platforms')
    platformCache = data.map((p) => ({ id: p.id, name: p.name, order: p.order }))
  } catch { /* dropdown khali rahega */ }
}

const map = (s) => ({
  ...s,
  platformId: s.platform?.id || s.platform,
  platformName: s.platform?.name || '',
  platformOrder: s.platform?.order ?? 0,
  tasks: s.tasksCount ?? 0,
  tasksCount: s.tasksCount ?? 0,
})

const body = (p) => ({
  platform: p.platformId || p.platform,
  name: String(p.name || '').trim(),
  logo: p.logo || null,
  logoBg: p.logoBg || '#f3f6fb',
  verified: Boolean(p.verified),
  verifiedColor: p.verifiedColor || '#2563eb',
  category: p.category || '',
  description: p.description || '',
  rating: Number(p.rating) || 0,
  reviewsCount: String(p.reviewsCount ?? '0'),
  productsCount: String(p.productsCount ?? '0'),
  products: (p.products || []).slice(0, 3).map((x) => ({ name: x.name, image: x.image || null })),
  displayOrder: Number(p.displayOrder) || 0,
  status: p.status === 'inactive' ? 'inactive' : 'active',
})

export const storesApi = {
  list: async (filters = {}) => {
    if (!platformCache.length) await loadPlatforms()
    const data = await call(
      api.get('/admin/stores', { params: clean({ search: filters.search, platform: filters.platform, status: filters.status }) }),
      'Unable to load stores',
    )
    return data.map(map)
  },
  get: async (id) => map(await call(api.get(`/admin/stores/${id}`), 'Unable to load store')),
  create: async (p) => map(await call(api.post('/admin/stores', body(p)), 'Unable to create store')),
  update: async (id, p) => map(await call(api.put(`/admin/stores/${id}`, body(p)), 'Unable to update store')),
  setStatus: async (id, status) => map(await call(api.patch(`/admin/stores/${id}/status`, { status }), 'Unable to change status')),
  bulkSetStatus: (ids, status) => call(api.post('/admin/stores/bulk-status', { ids, status }), 'Bulk update failed'),
  reorder: async () => ({ success: true }),
  platforms: () => platformCache,
}

export default storesApi