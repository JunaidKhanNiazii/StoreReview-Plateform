import api from '../axios.js'
import { call } from './_util.js'

export let auditLog = []
const STATUSES = ['active', 'coming_soon', 'inactive']

const body = (i) => ({
  name: String(i.name || '').trim(),
  logo: i.logo || null,
  bannerImage: i.bannerImage || null,
  theme: { from: i.theme?.from || '#073b9d', to: i.theme?.to || '#168df2' },
  description: String(i.description || '').trim(),
  status: STATUSES.includes(i.status) ? i.status : 'coming_soon',
  allowedPackageIds: (i.allowedPackageIds || []).map(String),
  order: Number(i.order) || 0,
})

export const platformsApi = {
  list: () => call(api.get('/admin/platforms'), 'Unable to load platforms'),
  get: (id) => call(api.get(`/admin/platforms/${id}`), 'Unable to load platform'),
  create: (input) => call(api.post('/admin/platforms', body(input)), 'Unable to create platform'),
  update: (id, input) => call(api.put(`/admin/platforms/${id}`, body(input)), 'Unable to update platform'),
  setStatus: (id, status) => call(api.patch(`/admin/platforms/${id}/status`, { status }), 'Unable to change status'),
  reorder: (id, direction) => call(api.patch(`/admin/platforms/${id}/reorder`, { direction }), 'Unable to reorder'),
  auditLog: async () => [],
}

export default platformsApi