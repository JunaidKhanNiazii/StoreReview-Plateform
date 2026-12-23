/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react'
import Button from '../../ui/Button.jsx'
import AuditNote from '../AuditNote.jsx'
import { validateSection } from '../../../api/admin/settings.api.js'

export default function SettingsSection({ title, description, section, initial, onSave, loading = false }) {
  const [values, setValues] = useState(initial)
  const [dirty, setDirty] = useState(false)
  const [touched, setTouched] = useState({})

  useEffect(() => {
    setValues(initial)
    setDirty(false)
    setTouched({})
  }, [initial])

  const errors = useMemo(() => (section ? validateSection(section, values) : {}), [section, values])

  const setField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }))
    setDirty(true)
  }

  const blur = (field) => setTouched((current) => ({ ...current, [field]: true }))

  const handleSave = () => {
    setTouched(Object.keys(values).reduce((acc, key) => ({ ...acc, [key]: true }), {}))
    if (Object.keys(errors).length) return
    onSave(values)
  }

  const fieldClass = 'h-10 w-full rounded-xl border-2 border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100'
  const errorFieldClass = 'border-error-500 focus:border-error-500 focus:ring-error-100'
  const labelClass = 'mb-1 block text-sm font-semibold text-neutral-800'

  const visibleError = (key) => (touched[key] && errors[key]) || ''

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-neutral-800">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-neutral-500">{description}</p>}
      </div>

      <div className="space-y-4">
        {Array.isArray(values)
          ? null
          : Object.keys(values).map((key) => (
            <FieldRenderer
              key={key}
              fieldKey={key}
              value={values[key]}
              onChange={(value) => setField(key, value)}
              onBlur={() => blur(key)}
              fieldClass={fieldClass}
              errorFieldClass={errorFieldClass}
              labelClass={labelClass}
              error={visibleError(key)}
            />
          ))}
      </div>

      {dirty && (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-warning-50 p-3">
          <span className="text-xs font-semibold text-warning-700">You have unsaved changes.</span>
          <Button variant="ghost" size="sm" onClick={() => { setValues(initial); setDirty(false); setTouched({}) }}>Discard</Button>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <AuditNote />
        <Button variant="primary" size="sm" loading={loading} disabled={!dirty} onClick={handleSave}>Save</Button>
      </div>
    </section>
  )
}

function FieldRenderer({ fieldKey, value, onChange, onBlur, fieldClass, errorFieldClass, labelClass, error }) {
  const isBoolean = typeof value === 'boolean'
  const label = labelFor(fieldKey)

  if (isBoolean) {
    return (
      <label className="flex items-center justify-between">
        <span className="text-sm font-semibold text-neutral-800">{label}</span>
        <button
          type="button"
          aria-pressed={value}
          onClick={() => onChange(!value)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${value ? 'bg-primary-600' : 'bg-neutral-300'}`}
        >
          <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${value ? 'translate-x-5' : 'translate-x-0.5'}`} />
        </button>
      </label>
    )
  }

  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input
        type="text"
        value={value ?? ''}
        readOnly={fieldKey === 'dailyResetTime'}
        onChange={(event) => onChange(fieldKey === 'dailyResetTime' ? event.target.value : event.target.value)}
        onBlur={onBlur}
        className={`${fieldClass} ${fieldKey === 'dailyResetTime' ? 'cursor-not-allowed bg-neutral-50 text-neutral-500' : ''} ${error ? errorFieldClass : ''}`}
        placeholder={placeholderFor(fieldKey)}
      />
      {error && <p className="mt-1 text-xs font-medium text-error-600">{error}</p>}
    </label>
  )
}

function labelFor(key) {
  const labels = {
    minWithdrawal: 'Minimum withdrawal (Rs.)',
    maxPerRequest: 'Maximum per request (Rs., optional)',
    withdrawalFee: 'Withdrawal fee (Rs. or %)',
    processingTime: 'Processing time text',
    withdrawalWindow: 'Withdrawal days/time window',
    upgradeWindowDays: 'Upgrade window (days from registration)',
    allowRenewalAfterExpiry: 'Allow renewal after expiry',
    notifyBeforeExpiryDays: 'Notify before expiry (days)',
    dailyTaskLimit: 'Default daily task limit',
    sessionTimeoutMinutes: 'Session timeout (minutes)',
    dailyResetTime: 'Daily reset time',
    allowRetryAfterRejection: 'Allow retry after rejection',
    whatsappUrl: 'WhatsApp channel URL',
    botimUrl: 'Botim URL',
    supportHours: 'Support hours text',
    responseTime: 'Response time text',
    maxOpenTickets: 'Max open tickets per user',
    maskMemberContacts: 'Mask member contacts',
    siteUrl: 'Site URL for referral links',
    maintenanceMode: 'Maintenance mode',
    maintenanceMessage: 'Maintenance message',
  }
  return labels[key] || key
}

function placeholderFor(key) {
  const placeholders = {
    whatsappUrl: 'https://wa.me/923001234567',
    botimUrl: 'https://botim.me/yourchannel',
    siteUrl: 'https://storesreviewer.com',
    processingTime: '1-3 business days',
    withdrawalWindow: '10:00 AM - 8:00 PM PKT',
    maintenanceMessage: 'We are performing maintenance. Please check back shortly.',
    supportHours: 'Support hours: 10 AM to 8 PM (PKT)',
    responseTime: 'We usually reply within 24 hours',
  }
  return placeholders[key] || ''
}
