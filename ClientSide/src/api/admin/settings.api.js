import api from '../axios.js'
import { call } from './_util.js'

export let auditLog = []
const RULE_AREAS = ['payment', 'bonus', 'withdrawal', 'referral', 'task']

// Referral toggle ko shared rakhne ke liye (page isse sunta hai)
const sharedReferralSettings = { autoApproveClean: false, requireEmailVerification: true, levels: 3 }
const listeners = new Set()
export const getSharedReferralSettings = () => ({ ...sharedReferralSettings })
export const updateSharedReferralSettings = (patch) => {
  Object.assign(sharedReferralSettings, patch)
  listeners.forEach((fn) => fn({ ...sharedReferralSettings }))
}
export const subscribeReferralSettings = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }

// Server hi asli validation karta hai
export const validateSection = () => ({})

const NUMERIC = ['minWithdrawal', 'maxPerRequest', 'withdrawalFee', 'upgradeWindowDays', 'notifyBeforeExpiryDays',
  'dailyTaskLimit', 'sessionTimeoutMinutes', 'maxOpenTickets']

const prep = (values) => {
  const o = { ...values }
  for (const k of NUMERIC) {
    if (!(k in o)) continue
    if (o[k] === '' || o[k] == null) { if (k === 'maxPerRequest') o[k] = null; else delete o[k] } else o[k] = Number(o[k])
  }
  return o
}

export const settingsApi = {
  list: () => call(api.get('/admin/settings'), 'Unable to load settings'),
  getSection: (section) => call(api.get(`/admin/settings/${section}`), 'Unable to load settings'),
  updateSection: (section, values) => call(api.put(`/admin/settings/${section}`, prep(values)), 'Unable to save settings'),
  getRuleAreas: () => RULE_AREAS,
  updateRules: (rules) => {
    const clean = Object.fromEntries(RULE_AREAS.map((a) => [a, (rules[a] || []).map((l) => String(l).trim()).filter(Boolean)]))
    return call(api.put('/admin/settings/rules', clean), 'Unable to save rules')
  },
  getReferralSettings: async () => {
    const d = await call(api.get('/admin/settings/referral'), 'Unable to load referral settings')
    updateSharedReferralSettings(d)
    return { ...sharedReferralSettings }
  },
  updateReferralSettings: async (patch) => {
    const d = await call(api.put('/admin/settings/referral', patch), 'Unable to save referral settings')
    updateSharedReferralSettings(d)
    return { ...sharedReferralSettings }
  },
  auditLog: async () => [],
}

export default settingsApi