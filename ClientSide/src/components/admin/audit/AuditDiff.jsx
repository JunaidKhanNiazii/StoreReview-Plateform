/* eslint-disable react/prop-types */
import { useMemo } from 'react'

const SENSITIVE_KEYS = ['password', 'token', 'secret', 'apikey', 'api_key', 'authorization']

const isSensitive = (key) => SENSITIVE_KEYS.some((s) => key.toLowerCase().includes(s))

const mask = () => '••••••••'

const flatten = (obj, prefix = '') => {
  const out = {}
  if (obj == null || typeof obj !== 'object') {
    if (prefix) out[prefix] = obj
    return out
  }
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (value != null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(out, flatten(value, path))
    } else {
      out[path] = isSensitive(key) ? mask() : value
    }
  }
  return out
}

const json = (value) => {
  try {
    return typeof value === 'string' ? JSON.parse(value) : value
  } catch {
    return value
  }
}

export default function AuditDiff({ before, after }) {
  const { added, removed, unchanged } = useMemo(() => {
    const bf = flatten(json(before))
    const af = flatten(json(after))
    const keys = [...new Set([...Object.keys(bf), ...Object.keys(af)])]
    const result = { added: [], removed: [], unchanged: [] }
    for (const key of keys) {
      const inBefore = key in bf
      const inAfter = key in af
      if (inBefore && inAfter) {
        if (JSON.stringify(bf[key]) === JSON.stringify(af[key])) result.unchanged.push({ key, value: af[key] })
        else result.added.push({ key, value: af[key], prev: bf[key] })
      } else if (inAfter) {
        result.added.push({ key, value: af[key] })
      } else {
        result.removed.push({ key, value: bf[key] })
      }
    }
    return result
  }, [before, after])

  const renderValue = (value) => {
    if (value == null) return <span className="text-neutral-400">—</span>
    if (typeof value === 'boolean') return value ? 'true' : 'false'
    if (Array.isArray(value)) return value.join(', ')
    return String(value)
  }

  if (added.length === 0 && removed.length === 0 && unchanged.length === 0) {
    return <p className="text-sm text-neutral-400">No before/after data recorded.</p>
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3">
        <p className="mb-2 text-xs font-bold uppercase text-neutral-500">Before</p>
        <dl className="space-y-1 text-xs">
          {removed.map(({ key, value }) => (
            <div key={key} className="flex items-start justify-between gap-2">
              <dt className="text-neutral-500">{key}</dt>
              <dd className="rounded bg-error-100 px-1 text-error-700 line-through">{renderValue(value)}</dd>
            </div>
          ))}
          {unchanged.map(({ key, value }) => (
            <div key={key} className="flex items-start justify-between gap-2">
              <dt className="text-neutral-400">{key}</dt>
              <dd className="text-neutral-500">{renderValue(value)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3">
        <p className="mb-2 text-xs font-bold uppercase text-neutral-500">After</p>
        <dl className="space-y-1 text-xs">
          {added.map(({ key, value, prev }) => (
            <div key={key} className="flex items-start justify-between gap-2">
              <dt className="text-neutral-600">{key}</dt>
              <dd>
                <span className="rounded bg-success-100 px-1 text-success-700">{renderValue(value)}</span>
                {prev !== undefined && <span className="ml-1 text-neutral-400 line-through">{renderValue(prev)}</span>}
              </dd>
            </div>
          ))}
          {unchanged.map(({ key, value }) => (
            <div key={key} className="flex items-start justify-between gap-2">
              <dt className="text-neutral-400">{key}</dt>
              <dd className="text-neutral-500">{renderValue(value)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
