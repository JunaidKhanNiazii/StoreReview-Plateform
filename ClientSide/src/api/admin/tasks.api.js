import api from '../axios.js'
import { clean, call, day } from './_util.js'

export let auditLog = []
let cache = { platforms: [], stores: [], packages: [] }

const loadOptions = async () => {
  try {
    const [pl, st, pk] = await Promise.all([
      api.get('/admin/platforms'), api.get('/admin/stores'), api.get('/admin/packages'),
    ])
    cache = {
      platforms: pl.data.map((p) => ({ id: p.id, name: p.name })),
      stores: st.data.map((s) => ({ id: s.id, name: s.name, platformId: s.platform?.id, platformName: s.platform?.name })),
      packages: pk.data,
    }
  } catch { /* dropdown khali */ }
}

const map = (t) => ({
  ...t,
  storeId: t.store?.id || t.store,
  storeName: t.store?.name || '',
  platformId: t.store?.platform?.id || '',
  platformName: t.store?.platform?.name || '',
  bonus: t.bonusEnabled ? t.bonusAmount : 0,
  bonusStartDate: day(t.bonusStartDate),
  bonusEndDate: day(t.bonusEndDate),
  startDate: day(t.startDate),
  endDate: day(t.endDate),
  linkTitle: t.linkTitle || '',
})

const body = (p) => {
  const o = {
    store: p.storeId || p.store,
    title: String(p.title || '').trim(),
    instructions: p.instructions || '',
    type: p.type,
    status: p.status || 'draft',
    payment: Number(p.payment) || 0,
    perPackagePayment: Object.fromEntries(
      Object.entries(p.perPackagePayment || {}).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [k, Number(v)]),
    ),
    bonusEnabled: Boolean(p.bonusEnabled),
    bonusAmount: Number(p.bonusAmount) || 0,
    bonusEligibility: p.bonusEligibility || 'always',
    bonusAfterN: Number(p.bonusAfterN) || 0,
    bonusMaxTotal: p.bonusMaxTotal ? Number(p.bonusMaxTotal) : null,
    verificationRequired: p.verificationRequired ?? true,
    minViewSeconds: Number(p.minViewSeconds) || 0,
    minAwaySeconds: Number(p.minAwaySeconds) || 0,
    minReviewChars: Number(p.minReviewChars) || 0,
    allowRetry: Boolean(p.allowRetry),
    startDate: p.startDate || null,
    endDate: p.endDate || null,
    bonusStartDate: p.bonusStartDate || null,
    bonusEndDate: p.bonusEndDate || null,
  }
  if (p.type === 'image') o.imageUrls = (p.imageUrls || []).filter(Boolean)
  if (p.type === 'video') { o.videoUrl = p.videoUrl; o.videoDuration = Number(p.videoDuration) || undefined }
  if (p.type === 'link') { o.linkUrl = p.linkUrl; if (p.linkTitle) o.linkTitle = p.linkTitle }
  return o
}

export const tasksApi = {
  list: async (filters = {}) => {
    if (!cache.platforms.length) await loadOptions()
    const data = await call(
      api.get('/admin/tasks', {
        params: clean({ search: filters.search, platform: filters.platform, store: filters.store, type: filters.type, status: filters.status }),
      }),
      'Unable to load tasks',
    )
    return data.map(map)
  },
  get: async (id) => map(await call(api.get(`/admin/tasks/${id}`), 'Unable to load task')),
  create: async (p) => map(await call(api.post('/admin/tasks', body(p)), 'Unable to create task')),
  update: async (id, p) => map(await call(api.put(`/admin/tasks/${id}`, body(p)), 'Unable to update task')),
  duplicate: async (id) => map(await call(api.post(`/admin/tasks/${id}/duplicate`), 'Unable to duplicate')),
  setStatus: async (id, status) => map(await call(api.patch(`/admin/tasks/${id}/status`, { status }), 'Unable to change status')),
  bulkSetStatus: (ids, status) => call(api.post('/admin/tasks/bulk-status', { ids, status }), 'Bulk update failed'),
  platforms: () => cache.platforms,
  stores: () => cache.stores,
  packages: () => cache.packages,
}

export default tasksApi