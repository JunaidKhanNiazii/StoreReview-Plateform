import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { CheckCircle2 } from 'lucide-react'
import accountApi from '../../../api/admin/account.api.js'
import Button from '../../ui/Button.jsx'
import Input from '../../ui/Input.jsx'
import AuditNote from '../AuditNote.jsx'

const EMPTY_FORM = { current: '', next: '', confirm: '' }

function validate({ current, next, confirm }) {
  const errors = {}
  if (!current) errors.current = 'Enter your current password'
  if (next.length < 8) errors.next = 'Use at least 8 characters'
  else if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) errors.next = 'Include at least one letter and one number'
  else if (next === current) errors.next = 'New password must be different from the current one'
  if (confirm !== next) errors.confirm = 'Passwords do not match'
  return errors
}

function getStrength(password) {
  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1
  return score
}

const STRENGTH_LABEL = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
const STRENGTH_BAR = ['bg-error-500', 'bg-error-500', 'bg-warning-500', 'bg-success-500', 'bg-success-600']

export default function ChangePasswordCard() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(false)

  const mutation = useMutation({
    mutationFn: ({ current, next }) => accountApi.changePassword({ current, next }),
    onSuccess: () => {
      setForm(EMPTY_FORM)
      setErrors({})
      setNotice(true)
      queryClient.invalidateQueries({ queryKey: ['admin', 'sessions'] })
      toast.success('Password changed')
    },
    onError: (error) => {
      setErrors({ current: error.message || 'Unable to change password' })
    },
  })

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setNotice(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    mutation.mutate({ current: form.current, next: form.next })
  }

  const strength = getStrength(form.next)

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h2 className="font-heading text-base font-bold text-neutral-800">Change password</h2>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5" autoComplete="off">
        <Input
          type="password"
          label="Current password"
          autoComplete="current-password"
          value={form.current}
          onChange={update('current')}
          error={errors.current}
        />

        <div className="space-y-2">
          <Input
            type="password"
            label="New password"
            autoComplete="new-password"
            value={form.next}
            onChange={update('next')}
            error={errors.next}
          />
          {form.next && (
            <div aria-live="polite" className="space-y-1">
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={`h-1.5 flex-1 rounded-full transition ${index < strength ? STRENGTH_BAR[strength] : 'bg-neutral-200'}`}
                  />
                ))}
              </div>
              <p className="text-xs text-neutral-500">Strength: {STRENGTH_LABEL[strength]}</p>
            </div>
          )}
          <p className="text-xs text-neutral-500">At least 8 characters with one letter and one number.</p>
        </div>

        <Input
          type="password"
          label="Confirm new password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={update('confirm')}
          error={errors.confirm}
        />

        {notice && (
          <div className="flex items-start gap-2 rounded-xl bg-success-50 p-3 text-sm text-success-700">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            Other sessions were logged out.
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button type="submit" loading={mutation.isPending}>
            Update password
          </Button>
          <AuditNote text="Password changes are logged. The password itself is never recorded." />
        </div>
      </form>
    </section>
  )
}
