import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import Input from '../../ui/Input.jsx'
import Button from '../../ui/Button.jsx'
import AuditNote from '../AuditNote.jsx'
import RuleChangeNotice from '../RuleChangeNotice.jsx'

const TIERS = [
  { value: 'bronze', label: 'Bronze' },
  { value: 'silver', label: 'Silver' },
  { value: 'gold', label: 'Gold' },
  { value: 'purple', label: 'Purple' },
]

const EXPIRY_MODES = [
  { value: 'from_activation', label: 'From activation date' },
  { value: 'fixed', label: 'Fixed date' },
]

const UPGRADE_MODES = [
  { value: 'full', label: 'Full package amount' },
  { value: 'difference', label: 'Difference from current package' },
]

const fieldClass =
  'h-10 rounded-xl border-2 border-neutral-200 bg-white px-3 text-sm font-normal text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100'

const numberOrEmpty = (value) => (value === '' ? '' : String(value))

function validate(form) {
  const errors = {}
  if (form.name.trim().length < 3 || form.name.trim().length > 50) errors.name = 'Name must be 3 to 50 characters'
  if (!form.tier) errors.tier = 'Select a tier'
  if (!form.investment || Number(form.investment) <= 0) errors.investment = 'Enter an investment amount'
  if (!form.dailyEarning || Number(form.dailyEarning) <= 0) errors.dailyEarning = 'Enter a daily earning value'
  if (!form.earnMin || Number(form.earnMin) <= 0) errors.earnMin = 'Enter a minimum'
  if (!form.earnMax || Number(form.earnMax) <= 0) errors.earnMax = 'Enter a maximum'
  if (Number(form.earnMin) > Number(form.earnMax)) errors.earnMin = 'Min cannot exceed max'
  if (!form.dailyTaskLimit || Number(form.dailyTaskLimit) <= 0) errors.dailyTaskLimit = 'Enter a task limit'
  if (!form.durationDays || Number(form.durationDays) <= 0) errors.durationDays = 'Enter duration in days'
  if (form.expiryMode === 'fixed' && !form.fixedExpiryDate) errors.fixedExpiryDate = 'Choose a fixed expiry date'
  if (form.displayOrder === '' || Number(form.displayOrder) < 0) errors.displayOrder = 'Enter a display order'
  return errors
}

const EMPTY_FORM = {
  name: '',
  tier: 'bronze',
  investment: '',
  dailyEarning: '',
  earnMin: '',
  earnMax: '',
  dailyTaskLimit: '',
  durationDays: '30',
  expiryMode: 'from_activation',
  fixedExpiryDate: '',
  upgradePriceMode: 'full',
  features: [''],
  allowedPlatformIds: [],
  displayOrder: '',
  status: 'active',
}

export default function PackageForm({ initial, platforms = [], estimatedDailyTotal, loading, onSubmit, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initial) {
      setForm({
        ...EMPTY_FORM,
        ...initial,
        features: initial.features?.length ? initial.features : [''],
        investment: numberOrEmpty(initial.investment),
        dailyEarning: numberOrEmpty(initial.dailyEarning),
        earnMin: numberOrEmpty(initial.earnMin),
        earnMax: numberOrEmpty(initial.earnMax),
        dailyTaskLimit: numberOrEmpty(initial.dailyTaskLimit),
        durationDays: numberOrEmpty(initial.durationDays),
        displayOrder: numberOrEmpty(initial.displayOrder),
      })
    } else {
      setForm({ ...EMPTY_FORM, displayOrder: String((platforms.length || 0) + 1) })
    }
  }, [initial])

  const set = (field) => (event) => {
    const value = event.target.value
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const setNumber = (field) => (event) => {
    const digits = event.target.value.replace(/[^\d]/g, '')
    setForm((current) => ({ ...current, [field]: digits }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const addFeature = () => setForm((current) => ({ ...current, features: [...current.features, ''] }))
  const updateFeature = (index, value) =>
    setForm((current) => ({ ...current, features: current.features.map((feature, i) => (i === index ? value : feature)) }))
  const removeFeature = (index) =>
    setForm((current) => ({ ...current, features: current.features.filter((_, i) => i !== index) }))
  const moveFeature = (index, direction) =>
    setForm((current) => {
      const next = [...current.features]
      const swapWith = index + direction
      if (swapWith < 0 || swapWith >= next.length) return current
      ;[next[index], next[swapWith]] = [next[swapWith], next[index]]
      return { ...current, features: next }
    })

  const togglePlatform = (id) =>
    setForm((current) => ({
      ...current,
      allowedPlatformIds: current.allowedPlatformIds.includes(id)
        ? current.allowedPlatformIds.filter((pid) => pid !== id)
        : [...current.allowedPlatformIds, id],
    }))

  const displayDaily = Number(form.dailyEarning) || 0
  const estimated = Number(estimatedDailyTotal) || 0
  const diff = Math.abs(displayDaily - estimated)
  const warn = displayDaily > 0 && estimated > 0 && diff > displayDaily * 0.1

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit({
      ...form,
      investment: Number(form.investment),
      dailyEarning: Number(form.dailyEarning),
      earnMin: Number(form.earnMin),
      earnMax: Number(form.earnMax),
      dailyTaskLimit: Number(form.dailyTaskLimit),
      durationDays: Number(form.durationDays),
      displayOrder: Number(form.displayOrder),
      features: form.features.filter(Boolean),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Name" value={form.name} onChange={set('name')} error={errors.name} maxLength={50} />
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Tier</label>
          <select value={form.tier} onChange={set('tier')} className={`${fieldClass} w-full`}>
            {TIERS.map((tier) => (
              <option key={tier.value} value={tier.value}>
                {tier.label}
              </option>
            ))}
          </select>
          {errors.tier && <p className="mt-1.5 text-xs font-medium text-error-600">{errors.tier}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Investment (Rs.)" inputMode="numeric" value={form.investment} onChange={setNumber('investment')} error={errors.investment} />
        <Input label="Daily earning display (Rs.)" inputMode="numeric" value={form.dailyEarning} onChange={setNumber('dailyEarning')} error={errors.dailyEarning} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Earn range min (Rs.)" inputMode="numeric" value={form.earnMin} onChange={setNumber('earnMin')} error={errors.earnMin} />
        <Input label="Earn range max (Rs.)" inputMode="numeric" value={form.earnMax} onChange={setNumber('earnMax')} error={errors.earnMax} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Daily task limit" inputMode="numeric" value={form.dailyTaskLimit} onChange={setNumber('dailyTaskLimit')} error={errors.dailyTaskLimit} />
        <Input label="Duration (days)" inputMode="numeric" value={form.durationDays} onChange={setNumber('durationDays')} error={errors.durationDays} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Expiry mode</label>
          <select value={form.expiryMode} onChange={set('expiryMode')} className={`${fieldClass} w-full`}>
            {EXPIRY_MODES.map((mode) => (
              <option key={mode.value} value={mode.value}>
                {mode.label}
              </option>
            ))}
          </select>
        </div>
        {form.expiryMode === 'fixed' && (
          <Input type="date" label="Fixed expiry date" value={form.fixedExpiryDate} onChange={set('fixedExpiryDate')} error={errors.fixedExpiryDate} />
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Upgrade price mode</label>
        <select value={form.upgradePriceMode} onChange={set('upgradePriceMode')} className={`${fieldClass} w-full`}>
          {UPGRADE_MODES.map((mode) => (
            <option key={mode.value} value={mode.value}>
              {mode.label}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-neutral-500">
          {form.upgradePriceMode === 'difference'
            ? 'Upgraders pay the difference between the new and current package.'
            : 'Upgraders pay the full new package amount.'}
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="block text-sm font-semibold text-neutral-800">Features</label>
          <Button type="button" variant="ghost" size="sm" onClick={addFeature} rightIcon={Plus}>
            Add feature
          </Button>
        </div>
        <div className="mt-2 space-y-2">
          {form.features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                value={feature}
                onChange={(event) => updateFeature(index, event.target.value)}
                placeholder="Feature description"
                className={`${fieldClass} flex-1`}
              />
              <button type="button" onClick={() => moveFeature(index, -1)} aria-label="Move up" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-neutral-200 text-neutral-500 hover:bg-neutral-50">
                <ArrowUp size={16} />
              </button>
              <button type="button" onClick={() => moveFeature(index, 1)} aria-label="Move down" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-neutral-200 text-neutral-500 hover:bg-neutral-50">
                <ArrowDown size={16} />
              </button>
              <button type="button" onClick={() => removeFeature(index)} aria-label="Remove feature" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-neutral-200 text-error-500 hover:bg-error-50">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Allowed platforms</label>
        {platforms.length === 0 ? (
          <p className="text-xs text-neutral-500">No platforms available yet.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {platforms.map((platform) => (
              <label key={platform.id} className="flex items-center gap-2 rounded-xl border-2 border-neutral-200 px-3 py-2 text-sm text-neutral-700">
                <input
                  type="checkbox"
                  checked={form.allowedPlatformIds.includes(platform.id)}
                  onChange={() => togglePlatform(platform.id)}
                  className="h-4 w-4 accent-primary-600"
                />
                {platform.name}
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Display order" inputMode="numeric" value={form.displayOrder} onChange={setNumber('displayOrder')} error={errors.displayOrder} />
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Status</label>
          <select value={form.status} onChange={set('status')} className={`${fieldClass} w-full`}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {estimated > 0 && (
        <div className={`rounded-xl p-3 text-sm ${warn ? 'bg-warning-50 text-warning-700' : 'bg-neutral-50 text-neutral-600'}`}>
          <p>
            Estimated daily total from tasks: Rs. {estimated.toLocaleString()}
            {warn && ' — this differs from the display value by more than 10%.'}
          </p>
        </div>
      )}

      <RuleChangeNotice />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" loading={loading}>
          Save package
        </Button>
        <div className="sm:text-right">
          <AuditNote text="This action will be logged." />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
