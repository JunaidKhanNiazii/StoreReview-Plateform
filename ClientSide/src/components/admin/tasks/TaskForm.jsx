/* eslint-disable react/prop-types */
import { useState } from 'react'
import toast from 'react-hot-toast'
import { X, ImagePlus, GripVertical } from 'lucide-react'
import ImageUpload from '../../common/ImageUpload.jsx'
import AuditNote from '../AuditNote.jsx'
import Button from '../../ui/Button.jsx'

const TYPE_OPTIONS = [
  { value: 'image', label: 'Image' },
  { value: 'video', label: 'Video' },
  { value: 'link', label: 'Link' },
]

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Draft' },
  { value: 'inactive', label: 'Inactive' },
]

const BONUS_ELIGIBILITY = [
  { value: 'always', label: 'Always' },
  { value: 'after_n', label: 'After N completed tasks today' },
  { value: 'date_range', label: 'Within date range' },
]

const inputClass = 'h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100'
const labelClass = 'mb-1 block text-xs font-bold text-neutral-700'

const Section = ({ title, children }) => (
  <div className="space-y-3 rounded-xl border border-neutral-100 p-4">
    <p className="text-sm font-bold text-neutral-800">{title}</p>
    {children}
  </div>
)

export default function TaskForm({ initial, stores, packages, onSubmit, loading, submitLabel = 'Save' }) {
  const [form, setForm] = useState(() => ({
    storeId: initial?.storeId || stores[0]?.id || '',
    title: initial?.title || '',
    instructions: initial?.instructions || '',
    status: initial?.status || 'active',
    type: initial?.type || 'image',
    imageUrls: initial?.imageUrls || [],
    videoUrl: initial?.videoUrl || '',
    videoDuration: initial?.videoDuration || 0,
    linkUrl: initial?.linkUrl || '',
    linkTitle: initial?.linkTitle || '',
    payment: initial?.payment ?? 50,
    perPackagePayment: initial?.perPackagePayment || {},
    bonusEnabled: initial?.bonusEnabled ?? false,
    bonusAmount: initial?.bonusAmount ?? 0,
    bonusEligibility: initial?.bonusEligibility || 'always',
    bonusAfterN: initial?.bonusAfterN ?? 0,
    bonusStartDate: initial?.bonusStartDate || '',
    bonusEndDate: initial?.bonusEndDate || '',
    bonusMaxTotal: initial?.bonusMaxTotal ?? '',
    verificationRequired: initial?.verificationRequired ?? true,
    minViewSeconds: initial?.minViewSeconds ?? 8,
    minAwaySeconds: initial?.minAwaySeconds ?? 8,
    minReviewChars: initial?.minReviewChars ?? 20,
    allowRetry: initial?.allowRetry ?? true,
    startDate: initial?.startDate || '',
    endDate: initial?.endDate || '',
  }))
  const [errors, setErrors] = useState({})

  const update = (key, value) => setForm((cur) => ({ ...cur, [key]: value }))
  const updatePkgPayment = (pkgId, value) => setForm((cur) => ({
    ...cur,
    perPackagePayment: { ...cur.perPackagePayment, [pkgId]: value },
  }))

  const addImage = (value) => {
    if (value.file.size > 5 * 1024 * 1024) { toast.error('Image must be 5MB or smaller.'); return }
    update('imageUrls', [...form.imageUrls, value.previewUrl])
  }
  const removeImage = (index) => update('imageUrls', form.imageUrls.filter((_, i) => i !== index))
  const moveImage = (index, dir) => {
    const next = [...form.imageUrls]
    const swap = index + dir
    if (swap < 0 || swap >= next.length) return
    ;[next[index], next[swap]] = [next[swap], next[index]]
    update('imageUrls', next)
  }

  const validate = () => {
    const next = {}
    if (!form.storeId) next.storeId = 'Store is required.'
    if (!form.title.trim()) next.title = 'Title is required.'
    if (form.type === 'video' && !form.videoUrl.trim()) next.videoUrl = 'Video URL is required.'
    if (form.type === 'link' && !form.linkUrl.trim()) next.linkUrl = 'Link URL is required.'
    if (form.type === 'image' && form.imageUrls.length === 0) next.imageUrls = 'At least one image is required.'
    if (!form.payment || form.payment <= 0) next.payment = 'Payment must be greater than 0.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = () => {
    if (!validate()) { toast.error('Please fix the errors.'); return }
    onSubmit({
      ...form,
      title: form.title.trim(),
      bonusAmount: form.bonusEnabled ? Number(form.bonusAmount) || 0 : 0,
      bonusMaxTotal: form.bonusMaxTotal ? Number(form.bonusMaxTotal) : null,
      videoDuration: Number(form.videoDuration) || 0,
      minViewSeconds: Number(form.minViewSeconds) || 0,
      minAwaySeconds: Number(form.minAwaySeconds) || 0,
      minReviewChars: Number(form.minReviewChars) || 0,
      bonusAfterN: Number(form.bonusAfterN) || 0,
    })
  }

  const packagePaymentForPkg2 = form.perPackagePayment['pkg_2'] ? Number(form.perPackagePayment['pkg_2']) : form.payment

  return (
    <div className="space-y-4">
      <Section title="Basics">
        <label className="block">
          <span className={labelClass}>Store</span>
          <select value={form.storeId} onChange={(e) => update('storeId', e.target.value)} className={inputClass}>
            {stores.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.platformName})</option>)}
          </select>
          {errors.storeId && <span className="mt-1 block text-xs text-error-600">{errors.storeId}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Title</span>
          <input value={form.title} onChange={(e) => update('title', e.target.value)} className={inputClass} placeholder="e.g. Review LuxeHome Store" />
          {errors.title && <span className="mt-1 block text-xs text-error-600">{errors.title}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Instructions</span>
          <textarea value={form.instructions} onChange={(e) => update('instructions', e.target.value)} className={`${inputClass} min-h-20 resize-y`} placeholder="Tell users what to do..." />
        </label>
        <label className="block">
          <span className={labelClass}>Status</span>
          <select value={form.status} onChange={(e) => update('status', e.target.value)} className={inputClass}>
            {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      </Section>

      <Section title="Content">
        <label className="block">
          <span className={labelClass}>Task type</span>
          <select value={form.type} onChange={(e) => update('type', e.target.value)} className={inputClass}>
            {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>

        {form.type === 'image' && (
          <div>
            <span className={labelClass}>Images (reorderable)</span>
            <div className="space-y-2">
              {form.imageUrls.map((url, i) => (
                <div key={i} className="flex items-center gap-2">
                  <GripVertical size={14} className="text-neutral-400" />
                  <div className="flex gap-1">
                    <button type="button" onClick={() => moveImage(i, -1)} className="text-xs text-neutral-400 hover:text-primary-600">↑</button>
                    <button type="button" onClick={() => moveImage(i, 1)} className="text-xs text-neutral-400 hover:text-primary-600">↓</button>
                  </div>
                  <img src={url} alt="" className="h-12 w-12 rounded-lg border border-neutral-200 object-cover" />
                  <button type="button" onClick={() => removeImage(i)} className="grid h-7 w-7 place-items-center rounded-md text-error-500 hover:bg-error-50"><X size={13} /></button>
                </div>
              ))}
            </div>
            <ImageUpload label="" accept="image/png,image/jpeg,image/webp" onChange={addImage} />
            {errors.imageUrls && <span className="mt-1 block text-xs text-error-600">{errors.imageUrls}</span>}
          </div>
        )}

        {form.type === 'video' && (
          <div className="space-y-2">
            <label className="block">
              <span className={labelClass}>Video URL</span>
              <input value={form.videoUrl} onChange={(e) => update('videoUrl', e.target.value)} className={inputClass} placeholder="https://..." />
              {errors.videoUrl && <span className="mt-1 block text-xs text-error-600">{errors.videoUrl}</span>}
            </label>
            <label className="block">
              <span className={labelClass}>Duration (seconds)</span>
              <input type="number" min="0" value={form.videoDuration} onChange={(e) => update('videoDuration', e.target.value)} className={inputClass} />
            </label>
          </div>
        )}

        {form.type === 'link' && (
          <div className="space-y-2">
            <label className="block">
              <span className={labelClass}>Link URL</span>
              <input value={form.linkUrl} onChange={(e) => update('linkUrl', e.target.value)} className={inputClass} placeholder="https://..." />
              {errors.linkUrl && <span className="mt-1 block text-xs text-error-600">{errors.linkUrl}</span>}
            </label>
            <label className="block">
              <span className={labelClass}>Link title</span>
              <input value={form.linkTitle} onChange={(e) => update('linkTitle', e.target.value)} className={inputClass} placeholder="e.g. Visit our store page" />
            </label>
          </div>
        )}
      </Section>

      <Section title="Payment">
        <label className="block">
          <span className={labelClass}>Default task payment (Rs.)</span>
          <input type="number" min="0" value={form.payment} onChange={(e) => update('payment', Number(e.target.value))} className={inputClass} />
          {errors.payment && <span className="mt-1 block text-xs text-error-600">{errors.payment}</span>}
        </label>
        <div>
          <span className={labelClass}>Per package payment (blank = default)</span>
          <div className="space-y-1">
            {packages.map((pkg) => (
              <div key={pkg.id} className="flex items-center gap-2">
                <span className="w-24 text-xs text-neutral-600">{pkg.name}</span>
                <input
                  type="number"
                  value={form.perPackagePayment[pkg.id] ?? ''}
                  onChange={(e) => updatePkgPayment(pkg.id, e.target.value)}
                  className={`${inputClass} h-9 w-32`}
                  placeholder={form.payment}
                />
              </div>
            ))}
          </div>
          <p className="mt-1 text-xs text-neutral-500">Total payment for Plan 2: Rs. {packagePaymentForPkg2.toLocaleString()}</p>
        </div>
      </Section>

      <Section title="Task bonus">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.bonusEnabled} onChange={(e) => update('bonusEnabled', e.target.checked)} className="h-4 w-4 accent-primary-600" />
          <span className="text-sm text-neutral-700">Enable bonus</span>
        </label>
        {form.bonusEnabled && (
          <div className="space-y-2">
            <label className="block">
              <span className={labelClass}>Bonus amount (Rs.)</span>
              <input type="number" min="0" value={form.bonusAmount} onChange={(e) => update('bonusAmount', Number(e.target.value))} className={inputClass} />
            </label>
            <label className="block">
              <span className={labelClass}>Eligibility</span>
              <select value={form.bonusEligibility} onChange={(e) => update('bonusEligibility', e.target.value)} className={inputClass}>
                {BONUS_ELIGIBILITY.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
            {form.bonusEligibility === 'after_n' && (
              <label className="block">
                <span className={labelClass}>N completed tasks today</span>
                <input type="number" min="0" value={form.bonusAfterN} onChange={(e) => update('bonusAfterN', e.target.value)} className={inputClass} />
              </label>
            )}
            {form.bonusEligibility === 'date_range' && (
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className={labelClass}>Start date</span>
                  <input type="date" value={form.bonusStartDate} onChange={(e) => update('bonusStartDate', e.target.value)} className={inputClass} />
                </label>
                <label className="block">
                  <span className={labelClass}>End date</span>
                  <input type="date" value={form.bonusEndDate} onChange={(e) => update('bonusEndDate', e.target.value)} className={inputClass} />
                </label>
              </div>
            )}
            <label className="block">
              <span className={labelClass}>Max total bonus (optional)</span>
              <input type="number" min="0" value={form.bonusMaxTotal} onChange={(e) => update('bonusMaxTotal', e.target.value)} className={inputClass} placeholder="No limit" />
            </label>
          </div>
        )}
        <p className="rounded-xl bg-neutral-50 p-2 text-sm font-bold text-neutral-800">
          Task payment Rs. {form.payment || 0} + bonus {form.bonusEnabled ? `Rs. ${form.bonusAmount || 0}` : 'Rs. 0'} = Rs. {(form.payment || 0) + (form.bonusEnabled ? form.bonusAmount || 0 : 0)}
        </p>
      </Section>

      <Section title="Verification">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.verificationRequired} onChange={(e) => update('verificationRequired', e.target.checked)} className="h-4 w-4 accent-primary-600" />
          <span className="text-sm text-neutral-700">Verification required (off = auto credit after submission)</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          <label className="block">
            <span className={labelClass}>Min view seconds</span>
            <input type="number" min="0" value={form.minViewSeconds} onChange={(e) => update('minViewSeconds', e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Min away seconds</span>
            <input type="number" min="0" value={form.minAwaySeconds} onChange={(e) => update('minAwaySeconds', e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Min review chars</span>
            <input type="number" min="0" value={form.minReviewChars} onChange={(e) => update('minReviewChars', e.target.value)} className={inputClass} />
          </label>
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.allowRetry} onChange={(e) => update('allowRetry', e.target.checked)} className="h-4 w-4 accent-primary-600" />
          <span className="text-sm text-neutral-700">Allow retry after rejection</span>
        </label>
      </Section>

      <Section title="Schedule">
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className={labelClass}>Start date (optional)</span>
            <input type="date" value={form.startDate} onChange={(e) => update('startDate', e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>End date (optional)</span>
            <input type="date" value={form.endDate} onChange={(e) => update('endDate', e.target.value)} className={inputClass} />
          </label>
        </div>
      </Section>

      <p className="rounded-xl bg-primary-50 px-3 py-2 text-xs font-medium text-primary-700">Changes apply to new submissions only. Pending submissions keep their old values.</p>
      <AuditNote />
      <Button className="w-full" onClick={submit} loading={loading}>{submitLabel}</Button>
    </div>
  )
}
