import api from '../axios.js'
import { call } from './_util.js'
import { getSharedReferralSettings, updateSharedReferralSettings } from './settings.api.js'

export let auditLog = []
export const PACKAGE_NAMES = ['Plan 1', 'Plan 2', 'Plan 3', 'Plan 4']

let pkgIds = [] // index 0 = Plan 1
const loadPackages = async () => {
  if (pkgIds.length) return
  const { data } = await api.get('/admin/packages')
  pkgIds = [...data].sort((a, b) => a.displayOrder - b.displayOrder).map((p) => p.id)
}

const toMatrix = (rule) => {
  const m = {}
  const levels = rule.levels || 3
  for (let l = 1; l <= levels; l++) m[l] = Object.fromEntries(PACKAGE_NAMES.map((n) => [n, 0]))
  for (const c of rule.cells || []) {
    const i = pkgIds.indexOf(c.package)
    if (i >= 0 && m[c.level]) m[c.level][PACKAGE_NAMES[i]] = c.amount
  }
  return m
}

const toCells = (matrix) => {
  const cells = []
  for (const [level, row] of Object.entries(matrix)) {
    PACKAGE_NAMES.forEach((n, i) => {
      if (pkgIds[i]) cells.push({ level: Number(level), package: pkgIds[i], amount: Number(row[n]) || 0 })
    })
  }
  return cells
}

const history = (h = []) =>
  h.map((v) => ({
    version: v.version,
    date: String(v.createdAt || '').slice(0, 10),
    who: 'Admin',
    note: v.note,
    changedCells: (v.changedCells || []).map((c) => ({ ...c, package: String(c.package).replace('Package', 'Plan') })),
  }))

export const referralRulesApi = {
  list: async () => {
    await loadPackages()
    const rule = await call(api.get('/admin/referral-rules'), 'Unable to load rules')
    const s = getSharedReferralSettings()
    return {
      matrix: toMatrix(rule),
      levels: rule.levels || 3,
      autoApproveClean: s.autoApproveClean,
      requireEmailVerification: s.requireEmailVerification,
      ruleHistory: history(rule.history),
      info: 'Commission is based on the referrer’s package at the time the new user registers. Referrers without an active package earn nothing.',
    }
  },
  getSettings: async () => getSharedReferralSettings(),
  updateSettings: async (patch) => {
    const { levels, ...rest } = patch
    if (Object.keys(rest).length) {
      const d = await call(api.put('/admin/settings/referral', rest), 'Unable to save')
      updateSharedReferralSettings(d)
    }
    if (levels !== undefined) updateSharedReferralSettings({ levels: Number(levels) })
    return getSharedReferralSettings()
  },
  previewDiff: async (nextMatrix) => {
    await loadPackages()
    const levels = Object.keys(nextMatrix).length
    const d = await call(api.post('/admin/referral-rules/preview', { levels, cells: toCells(nextMatrix) }), 'Unable to preview')
    return d.diff.map((c) => ({ ...c, package: String(c.package).replace('Package', 'Plan') }))
  },
  saveRules: async (nextMatrix) => {
    await loadPackages()
    const levels = Object.keys(nextMatrix).length
    await call(api.post('/admin/referral-rules', { levels, cells: toCells(nextMatrix) }), 'Unable to save rules')
    return referralRulesApi.list()
  },
  auditLog: async () => [],
}

export default referralRulesApi