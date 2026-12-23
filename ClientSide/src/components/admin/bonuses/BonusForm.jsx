/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react'
import Button from '../../ui/Button.jsx'
import AuditNote from '../AuditNote.jsx'
import RuleChangeNotice from '../RuleChangeNotice.jsx'
import LivePreview from './LivePreview.jsx'

const PACKAGE_OPTIONS = ['All packages', 'Plan 1', 'Plan 2', 'Plan 3', 'Plan 4']

const RULE_CHANGE_TEXT = 'Changes apply to new activity only. Bonuses already granted and past transactions keep their old values.'

const empty = {
  name: '',
  amount: '',
  type: 'fixed',
  package: 'All packages',
  startDate: '',
  endDate: '',
  durationDays: '',
  requiredTasks: '',
  maxLimit: { totalPayout: '', perUser: '' },
  status: 'active',
  description: '',
}

export default function BonusForm({ initial, onSave, onCancel, loading = false, submitLabel = 'Save bonus' }) {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (initial) {
      setValues({
        ...empty,
        ...initial,
        amount: String(initial.amount ?? ''),
        durationDays: String(initial.durationDays ?? ''),
        requiredTasks: String(initial.requiredTasks ?? ''),
        maxLimit: {
          totalPayout: initial.maxLimit?.totalPayout ? String(initial.maxLimit.totalPayout) : '',
          perUser: initial.maxLimit?.perUser ? String(initial.maxLimit.perUser) : '',
        },
      })
    } else {
      setValues(empty)
    }
    setErrors({})
  }, [initial])

  const setField = (field, value) => setValues((current) => ({ ...current, [field]: value }))
  const setMaxLimit = (field, value) => setValues((current) => ({ ...current, maxLimit: { ...current.maxLimit, [field]: value } }))

  const isTaskBased = values.type === 'task_based'

  const validate = () => {
    const next = {}
    if (!values.name.trim()) next.name = 'Bonus name is required'
    if (!values.amount || Number(values.amount) <= 0) next.amount = 'Amount must be greater than 0'
    if (!values.startDate) next.startDate = 'Start date is required'
    if (!values.endDate) next.endDate = 'End date is required'
    if (values.startDate && values.endDate && values.endDate < values.startDate) next.endDate = 'End date must be after start date'
    if (values.requiredTasks === '' || Number(values.requiredTasks) < 0) next.requiredTasks = 'Required tasks must be 0 or more'
    if (!values.durationDays || Number(values.durationDays) <= 0) next.durationDays = 'Duration must be greater than 0'
    return next
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({
      ...values,
      amount: Number(values.amount),
      durationDays: Number(values.durationDays),
      requiredTasks: Number(values.requiredTasks) || 0,
      maxLimit: {
        totalPayout: values.maxLimit.totalPayout ? Number(values.maxLimit.totalPayout) : null,
        perUser: values.maxLimit.perUser ? Number(values.maxLimit.perUser) : null,
      },
    })
  }

  const fieldClass = 'h-10 w-full rounded-xl border-2 border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100'
  const errorFieldClass = 'border-error-500 focus:border-error-500 focus:ring-error-100'
  const labelClass = 'mb-1 block text-sm font-semibold text-neutral-800'

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className={labelClass}>Bonus Name</label>
        <input
          value={values.name}
          onChange={(event) => setField('name', event.target.value)}
          className={`${fieldClass} ${errors.name ? errorFieldClass : ''}`}
          placeholder="e.g. Welcome Bonus"
        />
        {errors.name && <p className="mt-1 text-xs font-medium text-error-600">{errors.name}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Bonus Amount (Rs.)</label>
          <input
            type="number"
            min="1"
            value={values.amount}
            onChange={(event) => setField('amount', event.target.value)}
            className={`${fieldClass} ${errors.amount ? errorFieldClass : ''}`}
            placeholder="0"
          />
          {errors.amount && <p className="mt-1 text-xs font-medium text-error-600">{errors.amount}</p>}
        </div>
        <div>
          <label className={labelClass}>Bonus Type</label>
          <select
            value={values.type}
            onChange={(event) => setField('type', event.target.value)}
            className={fieldClass}
          >
            <option value="fixed">Fixed Amount</option>
            <option value="task_based">Task-Based Bonus</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Applicable Package</label>
        <select
          value={values.package}
          onChange={(event) => setField('package', event.target.value)}
          className={fieldClass}
        >
          {PACKAGE_OPTIONS.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Bonus Start Date</label>
          <input
            type="date"
            value={values.startDate}
            onChange={(event) => setField('startDate', event.target.value)}
            className={`${fieldClass} ${errors.startDate ? errorFieldClass : ''}`}
          />
          {errors.startDate && <p className="mt-1 text-xs font-medium text-error-600">{errors.startDate}</p>}
        </div>
        <div>
          <label className={labelClass}>Bonus End Date</label>
          <input
            type="date"
            value={values.endDate}
            onChange={(event) => setField('endDate', event.target.value)}
            className={`${fieldClass} ${errors.endDate ? errorFieldClass : ''}`}
          />
          {errors.endDate && <p className="mt-1 text-xs font-medium text-error-600">{errors.endDate}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Bonus Duration (days)</label>
          <input
            type="number"
            min="1"
            value={values.durationDays}
            onChange={(event) => setField('durationDays', event.target.value)}
            className={`${fieldClass} ${errors.durationDays ? errorFieldClass : ''}`}
            placeholder="How long it stays available to each user"
          />
          {errors.durationDays && <p className="mt-1 text-xs font-medium text-error-600">{errors.durationDays}</p>}
        </div>
        <div>
          <label className={labelClass}>
            {isTaskBased ? 'Required Number of Eligible Tasks' : 'Required Tasks (before credit)'}
          </label>
          <input
            type="number"
            min="0"
            value={values.requiredTasks}
            onChange={(event) => setField('requiredTasks', event.target.value)}
            className={`${fieldClass} ${errors.requiredTasks ? errorFieldClass : ''}`}
            placeholder={isTaskBased ? 'e.g. 1' : '0 = none'}
          />
          {errors.requiredTasks && <p className="mt-1 text-xs font-medium text-error-600">{errors.requiredTasks}</p>}
          <p className="mt-1 text-xs text-neutral-500">
            {isTaskBased ? 'Tasks the user must complete to earn this bonus.' : '0 means the bonus is credited without task completion.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Maximum Total Payout (optional)</label>
          <input
            type="number"
            min="0"
            value={values.maxLimit.totalPayout}
            onChange={(event) => setMaxLimit('totalPayout', event.target.value)}
            className={fieldClass}
            placeholder="Blank = unlimited"
          />
        </div>
        <div>
          <label className={labelClass}>Maximum Per User (optional)</label>
          <input
            type="number"
            min="0"
            value={values.maxLimit.perUser}
            onChange={(event) => setMaxLimit('perUser', event.target.value)}
            className={fieldClass}
            placeholder="Blank = unlimited"
          />
        </div>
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
        <label className={labelClass}>Description shown to users</label>
        <textarea
          value={values.description}
          onChange={(event) => setField('description', event.target.value)}
          rows={3}
          className="w-full rounded-xl border-2 border-neutral-200 p-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          placeholder="Explain what this bonus rewards"
        />
      </div>

      <LivePreview values={values} />

      <RuleChangeNotice text={RULE_CHANGE_TEXT} />
      <AuditNote />

      <div className="flex gap-2 pt-1">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>
        <Button type="submit" variant="primary" loading={loading} className="flex-1">{submitLabel}</Button>
      </div>
    </form>
  )
}
