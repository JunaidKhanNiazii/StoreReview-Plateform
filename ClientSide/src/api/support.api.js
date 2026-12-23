import api from './axios.js'

const fail = (e, fallback) => {
  const d = e?.response?.data
  const first = d?.details && Object.values(d.details)[0]?.[0]
  const err = new Error(first || d?.message || fallback)
  err.code = d?.code
  return err
}

async function uploadShot(shot) {
  const file = shot?.file
  if (!(file instanceof Blob)) return null
  const form = new FormData()
  form.append('file', file)
  const { data } = await api.post('/uploads', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  return data.url
}

export const supportApi = {
  getSettings: async () => (await api.get('/support/settings')).data,
  listTickets: async () => {
    const { data } = await api.get('/support/tickets')
    return Array.isArray(data) ? data : data.rows || data.tickets || []
  },
  createTicket: async (payload) => {
    try {
      const image = await uploadShot(payload.screenshot)
      const { data } = await api.post('/support/tickets', {
        category: payload.category,
        subject: payload.subject,
        message: payload.message,
        reference: payload.reference || '',
        ...(image ? { image } : {}),
      })
      return data
    } catch (e) { throw fail(e, 'Unable to create ticket') }
  },
  getTicket: async (id) => {
    try { return (await api.get(`/support/tickets/${id}`)).data }
    catch (e) { if (e?.response?.status === 404) return null; throw fail(e, 'Unable to load ticket') }
  },
  reply: async ({ id, message, screenshot }) => {
    try {
      const image = await uploadShot(screenshot)
      return (await api.post(`/support/tickets/${id}/reply`, { message, ...(image ? { image } : {}) })).data
    } catch (e) { throw fail(e, 'Unable to send reply') }
  },
  close: async (id) => {
    try { return (await api.post(`/support/tickets/${id}/close`)).data }
    catch (e) { throw fail(e, 'Unable to close ticket') }
  },
}

export default supportApi