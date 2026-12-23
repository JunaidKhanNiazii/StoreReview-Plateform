/* eslint-disable react/prop-types */
import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import Button from '../../ui/Button.jsx'
import AuditNote from '../AuditNote.jsx'
import { formatCurrency } from '../../../utils/formatCurrency.js'

export default function AdjustBalanceDrawer({ user, currentBalance, onSave, onCancel, loading = false }) {
  const [direction, setDirection] = useState('credit')
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState({})

  const validate = () => {
    const next = {}
    const amt = Number(amount)
    if (!amt || amt <= 0 || !Number.isInteger(amt)) next.amount = 'Enter a positive whole number'
    if (direction === 'debit' && amt > currentBalance) next.amount = 'Debit cannot exceed available balance'
    if (reason.trim().length < 10) next.reason = 'Reason must be at least 10 characters'
    return next
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({ direction, amount: Number(amount), reason: reason.trim() })
  }

  const fieldClass = 'h-10 w-full rounded-xl border-2 border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100'
  const errorFieldClass = 'border-error-500 focus:border-error-500 focus:ring-error-100'
  const labelClass = 'mb-1 block text-sm font-semibold text-neutral-800'

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <span className={labelClass}>Direction</span>
        <div className="flex gap-2">
          <button type="button" onClick={() => setDirection('credit')} className={`flex-1 rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition ${direction === 'credit' ? 'border-success-500 bg-success-50 text-success-700' : 'border-neutral-200 text-neutral-600'}`}>
            Credit (+)
          </button>
          <button type="button" onClick={() => setDirection('debit')} className={`flex-1 rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition ${direction === 'debit' ? 'border-error-500 bg-error-50 text-error-700' : 'border-neutral-200 text-neutral-600'}`}>
            Debit (-)
          </button>
        </div>
      </div>

      <div>
        <label className={labelClass}>Amount (Rs.)</label>
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className={`${fieldClass} ${errors.amount ? errorFieldClass : ''}`} placeholder="500" />
        {errors.amount && <p className="mt-1 text-xs font-medium text-error-600">{errors.amount}</p>}
      </div>

      <div>
        <label className={labelClass}>Reason (min 10 characters)</label>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className={`w-full rounded-xl border-2 p-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100 ${errors.reason ? 'border-error-500' : 'border-neutral-200'}`} placeholder="Explain why this adjustment is being made" />
        {errors.reason && <p className="mt-1 text-xs font-medium text-error-600">{errors.reason}</p>}
        <p className="mt-1 text-xs text-neutral-500">{reason.trim().length}/10 min</p>
      </div>

      <div className="rounded-xl bg-neutral-50 p-3 text-sm">
        <p className="font-semibold text-neutral-700">Confirmation</p>
        <p className="mt-1 text-neutral-600">
          {direction === 'credit' ? 'Credit' : 'Debit'} {amount && Number(amount) > 0 ? formatCurrency(Number(amount)) : 'Rs. 0'} {direction === 'credit' ? 'to' : 'from'} {user?.name}
        </p>
      </div>

      <AuditNote />

      <div className="flex gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>
        <Button type="submit" variant={direction === 'credit' ? 'primary' : 'danger'} loading={loading} className="flex-1">Confirm {direction}</Button>
      </div>
    </form>
  )
}
