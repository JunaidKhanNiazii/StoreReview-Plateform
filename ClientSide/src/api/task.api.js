import api from './axios.js'

const fail = (e, fallback) => {
  const d = e?.response?.data
  const first = d?.details && Object.values(d.details)[0]?.[0]
  const err = new Error(first || d?.message || fallback)
  err.code = d?.code
  err.response = e?.response
  return err
}

const mapStore = (s) => ({ ...s, platformId: String(s.platform?.id || s.platform || '') })

export const taskApi = {
  getPlatforms: async () => {
    const { data } = await api.get('/tasks/platforms')
    return {
      ...data,
      // frontend status: active/coming_soon; state backend ne diya (open/locked/soon)
      platforms: data.platforms.map((p) => ({ ...p, allowedPackageIds: p.allowedPackageIds || [] })),
    }
  },

  getPlatform: async (platformId) => {
    const { platforms } = await taskApi.getPlatforms()
    return platforms.find((p) => p.id === platformId) || null
  },

  getStores: async (platformId) => {
    try {
      const { data } = await api.get(`/tasks/platforms/${platformId}/stores`)
      return { ...data, stores: data.stores.map((s) => ({ ...s, platformId })) }
    } catch (e) {
      throw fail(e, 'Unable to load stores')
    }
  },

  // Session shuru: task + requirements + store ek saath
  startTask: async (storeId) => {
    try {
      const { data } = await api.post(`/tasks/stores/${storeId}/start`)
      return { ...data, store: mapStore(data.store) }
    } catch (e) {
      throw fail(e, 'Unable to start task')
    }
  },

  reportProgress: async (sessionId, progress) => {
    try {
      const { data } = await api.post(`/tasks/sessions/${sessionId}/progress`, progress)
      return data
    } catch (e) {
      throw fail(e, 'Progress failed')
    }
  },

  openLink: async (sessionId) => {
    try {
      const { data } = await api.post(`/tasks/sessions/${sessionId}/open-link`)
      return data // { url, serverOpenedAt }
    } catch (e) {
      throw fail(e, 'Unable to open link')
    }
  },

  completeStep: async (sessionId, step) => {
    try {
      const { data } = await api.post(`/tasks/sessions/${sessionId}/complete`, { step })
      return data
    } catch (e) {
      throw fail(e, 'Requirement not met')
    }
  },

  submitTask: async (sessionId, { rating, reviewText }) => {
    try {
      const { data } = await api.post(`/tasks/sessions/${sessionId}/submit`, { rating, reviewText })
      return data
    } catch (e) {
      throw fail(e, 'Unable to submit review')
    }
  },
}

export default taskApi