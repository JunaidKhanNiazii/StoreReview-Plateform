import api from './axios.js'

const msg = (e, fallback) => {
  const d = e?.response?.data
  const first = d?.details && Object.values(d.details)[0]?.[0]
  const err = new Error(first || d?.message || fallback)
  err.code = d?.code
  err.response = e?.response
  return err
}

// Screenshot: File/Blob ho to upload karke URL lo
async function toScreenshotUrl(shot) {
  const file = shot instanceof Blob ? shot : shot?.file instanceof Blob ? shot.file : null
  if (file) {
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post('/uploads', form, { headers: { 'Content-Type': 'multipart/form-data' } })
    return data.url
  }
  if (typeof shot === 'string' && shot.startsWith('http')) return shot
  throw new Error('Please select a payment screenshot')
}

const mapPackage = (p) => ({
  ...p,
  id: p.id,
  name: p.name,
  investment: p.investment,
  dailyEarning: p.dailyEarning,
  durationDays: p.durationDays,
  earnMin: p.earnMin,
  earnMax: p.earnMax,
  features: p.features || [],
  tier: p.tier,
  amountToPay: p.amountToPay ?? p.investment,
})

export const packageApi = {
  // Sirf packages ki array
  list: async () => {
    const { data } = await api.get('/packages')
    return (data.packages || []).map(mapPackage)
  },

  // Packages page ke liye: current package, pending request, upgrade window
  overview: async () => {
    const { data } = await api.get('/packages')
    return {
      packages: (data.packages || []).map(mapPackage),
      currentPackage: data.currentPackage,
      upgradeDaysLeft: data.upgradeDaysLeft,
      pendingRequest: data.pendingRequest,
    }
  },

  get: async (id) => {
    try {
      const { data } = await api.get(`/packages/${id}`)
      return mapPackage(data)
    } catch (e) {
      if (e?.response?.status === 404) return null
      throw msg(e, 'Unable to load package')
    }
  },

  submitPaymentProof: async (payload) => {
    try {
      const screenshotUrl = await toScreenshotUrl(payload.screenshot)
      const { data } = await api.post('/packages/requests', {
        packageId: payload.packageId,
        methodId: payload.methodId,
        transactionId: payload.transactionId,
        senderNumber: payload.senderNumber,
        screenshotUrl,
      })
      return { ...data, status: data.status || 'pending' } // { id, status }
    } catch (e) {
      if (e?.response) throw msg(e, 'Unable to submit payment')
      throw e
    }
  },

  getPaymentRequests: async () => {
    const { data } = await api.get('/packages')
    const p = data.pendingRequest
    return p ? [{ id: p.id, status: 'pending' }] : []
  },

  buy: async () => ({ success: true }),
}

export default packageApi