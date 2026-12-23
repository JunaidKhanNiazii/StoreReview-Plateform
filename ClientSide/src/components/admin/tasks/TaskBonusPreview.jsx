/* eslint-disable react/prop-types */
import { formatCurrency } from '../../../utils/formatCurrency.js'

export default function TaskBonusPreview({ payment = 0, bonusEnabled = false, bonusAmount = 0 }) {
  const total = (payment || 0) + (bonusEnabled ? bonusAmount || 0 : 0)
  const parts = [`Task payment ${formatCurrency(payment || 0)}`]
  if (bonusEnabled && bonusAmount > 0) parts.push(`bonus ${formatCurrency(bonusAmount)}`)
  return (
    <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-3">
      <p className="text-xs font-semibold text-neutral-500">Live example</p>
      <p className="mt-1 text-sm font-bold text-neutral-800">
        {parts.join(' + ')} = {formatCurrency(total)}
      </p>
    </div>
  )
}
