import api from '../axios.js'
import { call } from './_util.js'

export let auditLog = []
export const normalizeAccountNumber = (value) => String(value || '').replace(/\D/g, '')

const body = (v) => ({
  name: String(v.name || '').trim(),
  logo: String(v.logo || v.name || '').trim().slice(0, 2).toUpperCase(),
  logoImage: v.logoImage || null,
  receivingAccountTitle: String(v.receivingAccountTitle || '').trim(),
  receivingAccountNumber: normalizeAccountNumber(v.receivingAccountNumber),
  instructions: String(v.instructions || '').trim(),
  status: v.status === 'active' ? 'active' : 'inactive',
  order: Number(v.order) || 0,
})

export const paymentMethodsApi = {
  list: () => call(api.get('/admin/payment-methods'), 'Unable to load payment methods'),
  get: (id) => call(api.get(`/admin/payment-methods/${id}`), 'Unable to load method'),
  create: (values) => call(api.post('/admin/payment-methods', body(values)), 'Unable to create method'),
  update: (id, values, reason) =>
    call(api.put(`/admin/payment-methods/${id}`, { ...body(values), ...(reason ? { reason } : {}) }), 'Unable to update method'),
  setStatus: (id, status) => call(api.patch(`/admin/payment-methods/${id}/status`, { status }), 'Unable to change status'),
  reorder: (id, direction) => call(api.patch(`/admin/payment-methods/${id}/reorder`, { direction }), 'Unable to reorder'),
  auditLog: async () => [],
}

export default paymentMethodsApi