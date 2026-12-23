/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import Button from '../../ui/Button.jsx'
import AuditNote from '../AuditNote.jsx'
import PaymentMethodCard from '../../payment/PaymentMethodCard.jsx'
import { normalizeAccountNumber } from '../../../api/admin/paymentMethods.api.js'

const empty = {
  name: '',
  logo: '',
  logoImage: null,
  receivingAccountTitle: '',
  receivingAccountNumber: '',
  instructions: '',
  status: 'active',
}

export default function MethodForm({ initial, onSave, onCancel, loading = false, submitLabel = 'Save method' }) {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initial) {
      setValues({
        ...empty,
        ...initial,
        status: initial.active === false ? 'inactive' : 'active',
      })
    } else {
      setValues(empty)
    }
    setErrors({})
  }, [initial])

  const setField = (field, value) => setValues((current) => ({ ...current, [field]: value }))

  const accountChanged = Boolean(initial) && normalizeAccountNumber(values.receivingAccountNumber) !== normalizeAccountNumber(initial.receivingAccountNumber)

  const previewMethod = useMemo(() => ({
    id: 'preview',
    name: values.name || 'Method name',
    logo: values.logo || values.name.slice(0, 2).toUpperCase(),
    active: values.status === 'active',
  }), [values.name, values.logo, values.status])

  const validate = () => {
    const next = {}
    if (!values.name.trim()) next.name = 'Method name is required'
    if (!values.receivingAccountTitle.trim()) next.receivingAccountTitle = 'Account title is required'
    if (!/^03\d{9}$/.test(normalizeAccountNumber(values.receivingAccountNumber))) {
      next.receivingAccountNumber = 'Enter an 11-digit number starting with 03'
    }
    return next
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({ ...values, receivingAccountNumber: normalizeAccountNumber(values.receivingAccountNumber) })
  }

  const handleLogo = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !file.type.startsWith('image/')) return
    setField('logoImage', URL.createObjectURL(file))
  }

  const fieldClass = 'h-10 w-full rounded-xl border-2 border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100'
  const errorFieldClass = 'border-error-500 focus:border-error-500 focus:ring-error-100'
  const labelClass = 'mb-1 block text-sm font-semibold text-neutral-800'

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className={labelClass}>Method name</label>
        <input
          value={values.name}
          onChange={(event) => setField('name', event.target.value)}
          className={`${fieldClass} ${errors.name ? errorFieldClass : ''}`}
          placeholder="e.g. JazzCash"
        />
        {errors.name && <p className="mt-1 text-xs font-medium text-error-600">{errors.name}</p>}
      </div>

      <div>
        <label className={labelClass}>Logo</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleLogo}
          className="block w-full text-sm text-neutral-600 file:mr-3 file:rounded-xl file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:font-semibold file:text-primary-700"
        />
        {values.logoImage && (
          <img src={values.logoImage} alt="Logo preview" className="mt-2 h-12 w-12 rounded-xl border border-neutral-100 object-contain" />
        )}
      </div>

      <div>
        <label className={labelClass}>Receiving Account Title</label>
        <input
          value={values.receivingAccountTitle}
          onChange={(event) => setField('receivingAccountTitle', event.target.value)}
          className={`${fieldClass} ${errors.receivingAccountTitle ? errorFieldClass : ''}`}
          placeholder="e.g. StoresReviewer"
        />
        {errors.receivingAccountTitle && <p className="mt-1 text-xs font-medium text-error-600">{errors.receivingAccountTitle}</p>}
      </div>

      <div>
        <label className={labelClass}>Receiving Account Number</label>
        <input
          value={values.receivingAccountNumber}
          onChange={(event) => setField('receivingAccountNumber', event.target.value)}
          className={`${fieldClass} ${errors.receivingAccountNumber ? errorFieldClass : ''}`}
          placeholder="03XXXXXXXXX"
        />
        {errors.receivingAccountNumber && <p className="mt-1 text-xs font-medium text-error-600">{errors.receivingAccountNumber}</p>}
        {accountChanged && (
          <div className="mt-2 flex items-start gap-2 rounded-xl bg-warning-50 p-3 text-xs text-warning-700">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            <span>Pending package requests were paid to the old number. Keep the old account active until they are reviewed.</span>
          </div>
        )}
      </div>

      <div>
        <label className={labelClass}>Status</label>
        <select
          value={values.status}
          onChange={(event) => setField('status', event.target.value)}
          className={fieldClass}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div>
        <label className={labelClass}>Instruction text (optional)</label>
        <textarea
          value={values.instructions}
          onChange={(event) => setField('instructions', event.target.value)}
          rows={3}
          className="w-full rounded-xl border-2 border-neutral-200 p-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          placeholder="Shown to users on the payment page"
        />
      </div>

      <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
        <p className="mb-3 text-sm font-semibold text-neutral-700">Live preview (as users see it)</p>
        <PaymentMethodCard
          method={previewMethod}
          accountTitle={values.receivingAccountTitle || 'Not added'}
          accountNumber={values.receivingAccountNumber || 'Not added'}
        />
      </div>

      <AuditNote />

      <div className="flex gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>
        <Button type="submit" variant="primary" loading={loading} className="flex-1">{submitLabel}</Button>
      </div>
    </form>
  )
}
