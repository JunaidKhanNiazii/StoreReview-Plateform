import { formatCurrency } from '../../utils/formatCurrency.js'
import { formatDate } from '../../utils/formatDate.js'
import Badge from '../ui/Badge.jsx'

export default function ActivePackageCard({ pkg }) {
  if (!pkg) return null

  const today = new Date()
  const start = new Date(pkg.startDate)
  const expiry = new Date(pkg.expiryDate)
  const total = expiry - start
  const elapsed = today - start
  const progress = Math.min(100, Math.max(0, (elapsed / total) * 100))
  const daysRemaining = Math.max(0, Math.ceil((expiry - today) / (1000 * 60 * 60 * 24)))
  const expired = today > expiry

  return (
    <div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-[0_4px_18px_rgba(0,87,255,0.06)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium text-neutral-500">Active Package</p>
          <h3 className="font-heading text-lg font-bold text-neutral-800">{pkg.name}</h3>
        </div>
        {expired ? (
          <Badge color="neutral">Expired</Badge>
        ) : (
          <Badge color="success">Active</Badge>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <Field label="Investment" value={formatCurrency(pkg.investment)} />
        <Field label="Daily Earning" value={formatCurrency(pkg.dailyEarning)} />
        <Field label="Start Date" value={formatDate(pkg.startDate)} />
        <Field label="Expiry Date" value={formatDate(pkg.expiryDate)} />
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500">
          <span>Progress</span>
          <span>{expired ? 'Completed' : `${daysRemaining} days left`}</span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
          <div
            className={`h-full rounded-full ${expired ? 'bg-neutral-400' : 'bg-primary-600'}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  )
}

function Field({ label, value }) {
  return (
    <div className="leading-tight">
      <p className="text-[11px] font-medium text-neutral-500">{label}</p>
      <p className="mt-0.5 font-heading text-sm font-bold text-neutral-800">{value}</p>
    </div>
  )
}
