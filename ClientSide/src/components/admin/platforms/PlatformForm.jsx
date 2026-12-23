import { useEffect, useState } from 'react'
import { Camera, Trash2 } from 'lucide-react'
import Input from '../../ui/Input.jsx'
import Button from '../../ui/Button.jsx'
import AuditNote from '../AuditNote.jsx'
import RuleChangeNotice from '../RuleChangeNotice.jsx'
import PlatformPreview from './PlatformPreview.jsx'

const STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'coming_soon', label: 'Coming soon' },
  { value: 'inactive', label: 'Inactive' },
]

const fieldClass =
  'h-10 rounded-xl border-2 border-neutral-200 bg-white px-3 text-sm font-normal text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100'

function validate(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = 'Name must be at least 2 characters'
  if (!form.description.trim()) errors.description = 'Enter a short description'
  if (form.displayOrder === '' || Number(form.displayOrder) < 0) errors.displayOrder = 'Enter a display order'
  return errors
}

const EMPTY_FORM = {
  name: '',
  logo: null,
  bannerImage: null,
  theme: { from: '#073b9d', to: '#168df2' },
  description: '',
  status: 'coming_soon',
  allowedPackageIds: [],
  order: '',
}

function readFile(file, onChange, onError) {
  if (!file) return
  if (!file.type.startsWith('image/')) {
    onError('Please choose an image file')
    return
  }
  if (file.size > 2 * 1024 * 1024) {
    onError('Image must be 2MB or smaller')
    return
  }
  onChange(URL.createObjectURL(file))
}

export default function PlatformForm({ initial, packages = [], loading, onSubmit, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [imageError, setImageError] = useState('')

  useEffect(() => {
    if (initial) {
      setForm({ ...EMPTY_FORM, ...initial, order: String(initial.order ?? '') })
    } else {
      setForm({ ...EMPTY_FORM, order: String((packages.length || 0) + 1) })
    }
  }, [initial])

  const set = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const setColor = (key) => (event) => setForm((current) => ({ ...current, theme: { ...current.theme, [key]: event.target.value } }))

  const togglePackage = (id) =>
    setForm((current) => ({
      ...current,
      allowedPackageIds: current.allowedPackageIds.includes(id)
        ? current.allowedPackageIds.filter((pid) => pid !== id)
        : [...current.allowedPackageIds, id],
    }))

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit({ ...form, order: Number(form.order) })
  }

  const preview = { ...form, name: form.name || 'Platform', id: 'preview' }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Input label="Name" value={form.name} onChange={set('name')} error={errors.name} maxLength={50} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Logo</label>
              {form.logo ? (
                <div className="flex items-center gap-3">
                  <img src={form.logo} alt="Logo" className="h-12 w-12 rounded-full object-cover" />
                  <Button type="button" variant="ghost" size="sm" rightIcon={Trash2} onClick={() => setForm((current) => ({ ...current, logo: null }))}>
                    Remove
                  </Button>
                </div>
              ) : (
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-primary-700 px-3 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-50">
                  <Camera size={16} />
                  Upload logo
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => readFile(event.target.files?.[0], (value) => setForm((current) => ({ ...current, logo: value })), setImageError)}
                  />
                </label>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Banner image</label>
              {form.bannerImage ? (
                <div className="flex items-center gap-3">
                  <img src={form.bannerImage} alt="Banner" className="h-12 w-20 rounded-lg object-cover" />
                  <Button type="button" variant="ghost" size="sm" rightIcon={Trash2} onClick={() => setForm((current) => ({ ...current, bannerImage: null }))}>
                    Remove
                  </Button>
                </div>
              ) : (
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-primary-700 px-3 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-50">
                  <Camera size={16} />
                  Upload banner
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => readFile(event.target.files?.[0], (value) => setForm((current) => ({ ...current, bannerImage: value })), setImageError)}
                  />
                </label>
              )}
            </div>
          </div>
          {imageError && <p className="text-xs font-medium text-error-600">{imageError}</p>}

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Banner gradient</label>
            <div className="flex items-center gap-3">
              <input type="color" value={form.theme.from} onChange={setColor('from')} className="h-10 w-12 cursor-pointer rounded-lg border border-neutral-200" />
              <input type="color" value={form.theme.to} onChange={setColor('to')} className="h-10 w-12 cursor-pointer rounded-lg border border-neutral-200" />
              <div className="h-10 flex-1 rounded-xl" style={{ background: `linear-gradient(135deg, ${form.theme.from}, ${form.theme.to})` }} />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Description</label>
            <textarea
              value={form.description}
              onChange={set('description')}
              rows={3}
              className={`${fieldClass} w-full py-2`}
              placeholder="Short description shown on the platform card"
            />
            {errors.description && <p className="mt-1.5 text-xs font-medium text-error-600">{errors.description}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Status</label>
              <select value={form.status} onChange={set('status')} className={`${fieldClass} w-full`}>
                {STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
            <Input label="Display order" inputMode="numeric" value={form.order} onChange={(event) => setForm((current) => ({ ...current, order: event.target.value.replace(/[^\d]/g, '') }))} error={errors.displayOrder} />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-neutral-800">Available for packages</label>
            {packages.length === 0 ? (
              <p className="text-xs text-neutral-500">No packages available yet.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {packages.map((pkg) => (
                  <label key={pkg.id} className="flex items-center gap-2 rounded-xl border-2 border-neutral-200 px-3 py-2 text-sm text-neutral-700">
                    <input type="checkbox" checked={form.allowedPackageIds.includes(pkg.id)} onChange={() => togglePackage(pkg.id)} className="h-4 w-4 accent-primary-600" />
                    {pkg.name}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:sticky lg:top-4">
          <p className="mb-2 text-sm font-semibold text-neutral-800">Live preview</p>
          <PlatformPreview platform={preview} />
        </div>
      </div>

      <RuleChangeNotice />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" loading={loading}>
          Save platform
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
