/* eslint-disable react/prop-types */
import { useState } from 'react'
import toast from 'react-hot-toast'
import { BadgeCheck, X, Upload } from 'lucide-react'
import AuditNote from '../AuditNote.jsx'
import Button from '../../ui/Button.jsx'
import StoreLivePreview from './StoreLivePreview.jsx'

const COLOR_PRESETS = ['#f3f6fb', '#fff7ed', '#f0fdf4', '#eff6ff', '#fdf4ff', '#fef2f2']

const Field = ({ label, error, children, hint }) => (
  <label className="block min-w-0">
    <span className="mb-1 block text-xs font-bold text-neutral-700">{label}</span>
    {children}
    {hint && !error && <span className="mt-1 block text-[11px] text-neutral-400">{hint}</span>}
    {error && <span className="mt-1 block text-xs text-error-600">{error}</span>}
  </label>
)

const inputClass = 'h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100'

export default function StoreForm({ initial, platforms, onSubmit, loading, submitLabel = 'Save' }) {
  const [form, setForm] = useState(() => ({
    platformId: initial?.platformId || platforms[0]?.id || '',
    name: initial?.name || '',
    logo: initial?.logo || null,
    logoBg: initial?.logoBg || '#f3f6fb',
    verified: initial?.verified ?? true,
    verifiedColor: initial?.verifiedColor || '#f97316',
    category: initial?.category || '',
    rating: initial?.rating ?? 4.0,
    reviewsCount: initial?.reviewsCount ?? 0,
    productsCount: initial?.productsCount || '',
    description: initial?.description || '',
    taskType: initial?.task?.type || 'image',
    bonus: initial?.task?.bonus ?? 0,
    displayOrder: initial?.displayOrder ?? 1,
    products: initial?.products || [{ name: '', image: null }, { name: '', image: null }, { name: '', image: null }],
    status: initial?.status || 'active',
  }))
  const [errors, setErrors] = useState({})

  const update = (key, value) => setForm((cur) => ({ ...cur, [key]: value }))
  const updateProduct = (index, key, value) => setForm((cur) => {
    const products = [...cur.products]
    products[index] = { ...products[index], [key]: value }
    return { ...cur, products }
  })

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Name is required.'
    if (form.rating < 0 || form.rating > 5) next.rating = 'Rating must be 0–5.'
    if (form.description.length > 200) next.description = 'Description cannot exceed 200 characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleLogoFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { toast.error('Logo must be 5MB or smaller.'); return }
    const reader = new FileReader()
    reader.onload = () => update('logo', reader.result)
    reader.readAsDataURL(file)
  }

  const handleProductFile = (index, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be 5MB or smaller.'); return }
    const reader = new FileReader()
    reader.onload = () => updateProduct(index, 'image', reader.result)
    reader.readAsDataURL(file)
  }

  const submit = () => {
    if (!validate()) return
    onSubmit({
      ...form,
      name: form.name.trim(),
      products: form.products.map((p, i) => ({ name: p.name || `Product ${i + 1}`, image: p.image })),
      logo: form.logo,
    })
  }

  const previewStore = {
    ...form,
    id: initial?.id || 'preview',
    logo: form.logo,
    task: { id: 'preview', type: form.taskType, payment: 50, bonus: form.bonus },
    todayStatus: 'available',
  }

  return (
    <div className="min-w-0 space-y-4">
      {/* Platform */}
      <Field label="Platform">
        <select value={form.platformId} onChange={(e) => update('platformId', e.target.value)} className={inputClass}>
          {platforms.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Field>

      {/* Store name */}
      <Field label="Store name" error={errors.name}>
        <input value={form.name} onChange={(e) => update('name', e.target.value)} className={inputClass} placeholder="Store name" />
      </Field>

      {/* Category */}
      <Field label="Category">
        <input value={form.category} onChange={(e) => update('category', e.target.value)} className={inputClass} placeholder="e.g. Electronics" />
      </Field>

      {/* Logo upload — 96px dashed square */}
      <Field label="Logo">
        <div className="flex items-center gap-3">
          <label className="relative grid h-24 w-24 shrink-0 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 transition hover:border-primary-400 hover:bg-primary-50">
            {form.logo ? (
              <>
                <img src={form.logo} alt="" className="h-full w-full rounded-xl object-contain" />
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); update('logo', null) }}
                  className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-white text-neutral-600 shadow"
                >
                  <X size={12} />
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-1 text-neutral-400">
                <Upload size={20} />
                <span className="text-[10px]">Upload</span>
              </div>
            )}
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleLogoFile} className="hidden" />
          </label>
          <p className="text-xs text-neutral-400">96×96px recommended. PNG, JPG or WebP up to 5MB.</p>
        </div>
      </Field>

      {/* Logo background color — swatch row */}
      <Field label="Logo background color">
        <div className="flex flex-wrap items-center gap-2">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => update('logoBg', c)}
              className={`h-9 w-9 rounded-lg border-2 transition ${form.logoBg === c ? 'border-primary-600 ring-2 ring-primary-200' : 'border-neutral-200'}`}
              style={{ backgroundColor: c }}
            />
          ))}
          <label className="relative h-9 w-9 cursor-pointer overflow-hidden rounded-lg border border-neutral-200" style={{ backgroundColor: form.logoBg }}>
            <input type="color" value={form.logoBg} onChange={(e) => update('logoBg', e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        </div>
      </Field>

      {/* Verified toggle + badge color */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Verified">
          <label className="flex h-11 items-center gap-2 rounded-xl border border-neutral-200 px-3">
            <input type="checkbox" checked={form.verified} onChange={(e) => update('verified', e.target.checked)} className="h-4 w-4 accent-primary-600" />
            <span className="flex items-center gap-1 text-sm text-neutral-700">
              Show badge
              <BadgeCheck size={16} fill="currentColor" strokeWidth={2.5} style={{ color: form.verifiedColor }} className="text-white" />
            </span>
          </label>
        </Field>
        <Field label="Badge color">
          <label className="relative block h-11 w-full cursor-pointer overflow-hidden rounded-xl border border-neutral-200" style={{ backgroundColor: form.verifiedColor }}>
            <input type="color" value={form.verifiedColor} onChange={(e) => update('verifiedColor', e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-bold text-white mix-blend-difference">{form.verifiedColor}</span>
          </label>
        </Field>
      </div>

      {/* Rating + Reviews — 2 col from 640px */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Rating (0–5)" error={errors.rating}>
          <input type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => update('rating', Number(e.target.value))} className={inputClass} />
        </Field>
        <Field label="Reviews count" hint="Text like '1,280' or '34.2K'">
          <input value={form.reviewsCount} onChange={(e) => update('reviewsCount', e.target.value)} className={inputClass} placeholder="e.g. 1,280" />
        </Field>
      </div>

      {/* Products count + Display order — 2 col from 640px */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Products count" hint="Text like '500+' or '1M+'">
          <input value={form.productsCount} onChange={(e) => update('productsCount', e.target.value)} className={inputClass} placeholder="e.g. 500+" />
        </Field>
        <Field label="Display order" hint="Lower numbers appear first">
          <input type="number" min="1" value={form.displayOrder} onChange={(e) => update('displayOrder', Number(e.target.value))} className={inputClass} />
        </Field>
      </div>

      {/* Task bonus — single column */}
      <Field label="Task bonus (Rs.)" hint="Extra bonus amount on top of payment">
        <input type="number" min="0" value={form.bonus} onChange={(e) => update('bonus', Number(e.target.value))} className={inputClass} />
      </Field>

      {/* Description with counter */}
      <Field label="Description" error={errors.description} hint={`${form.description.length}/200`}>
        <textarea maxLength={200} value={form.description} onChange={(e) => update('description', e.target.value)} className={`${inputClass} min-h-20 resize-y py-2.5`} />
      </Field>

      {/* Product thumbnails — 3 square tiles */}
      <Field label="Product thumbnails (3)">
        <div className="grid grid-cols-3 gap-3">
          {form.products.map((product, i) => (
            <div key={i} className="space-y-1">
              <label className="relative block aspect-square cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 transition hover:border-primary-400">
                {product.image ? (
                  <>
                    <img src={product.image} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={(e) => { e.preventDefault(); updateProduct(i, 'image', null) }}
                      className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white text-neutral-600 shadow"
                    >
                      <X size={12} />
                    </button>
                  </>
                ) : (
                  <div className="grid h-full place-items-center text-neutral-400"><Upload size={18} /></div>
                )}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => handleProductFile(i, e)} className="hidden" />
              </label>
              <input value={product.name} onChange={(e) => updateProduct(i, 'name', e.target.value)} className="h-8 w-full rounded-lg border border-neutral-200 px-2 text-xs" placeholder={`Product ${i + 1}`} />
            </div>
          ))}
        </div>
      </Field>

      {/* Status */}
      <Field label="Status">
        <select value={form.status} onChange={(e) => update('status', e.target.value)} className={inputClass}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </Field>

      <p className="rounded-xl bg-warning-50 px-3 py-2 text-xs font-medium text-warning-700">These numbers are display data only. They are not the user ratings.</p>

      <StoreLivePreview store={previewStore} />

      <AuditNote text="This action will be logged in the audit trail." />

      <Button className="w-full" onClick={submit} loading={loading}>{submitLabel}</Button>
    </div>
  )
}
