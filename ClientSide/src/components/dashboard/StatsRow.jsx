import { CheckCircle2, Clock, Gift } from 'lucide-react'
import { formatCurrency } from '../../utils/formatCurrency.js'

export default function StatsRow({ approvedPayments, pendingPayments, bonusAmount }) {
  const stats = [
    {
      label: 'Approved Payments',
      value: formatCurrency(approvedPayments),
      icon: CheckCircle2,
      tone: 'text-success-600 bg-success-50',
    },
    {
      label: 'Pending Payments',
      value: formatCurrency(pendingPayments),
      icon: Clock,
      tone: 'text-warning-600 bg-warning-50',
    },
    {
      label: 'Bonus Amount',
      value: formatCurrency(bonusAmount),
      icon: Gift,
      tone: 'text-primary-700 bg-primary-50',
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-2xl border border-neutral-100 bg-white p-3.5 shadow-[0_4px_18px_rgba(0,87,255,0.06)]"
        >
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${s.tone}`}>
            <s.icon size={18} />
          </span>
          <p className="mt-2.5 font-heading text-base font-bold text-neutral-800">{s.value}</p>
          <p className="mt-0.5 text-[10px] font-medium leading-tight text-neutral-500">
            {s.label}
          </p>
        </div>
      ))}
    </div>
  )
}
