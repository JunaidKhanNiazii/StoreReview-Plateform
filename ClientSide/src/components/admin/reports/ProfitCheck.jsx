/* eslint-disable react/prop-types */
import { formatCurrency } from '../../../utils/formatCurrency.js'

export default function ProfitCheck({ profitCheck }) {
  if (!profitCheck) return null
  const { totalRevenue, taskPayouts, bonusPayouts, referralPayouts, withdrawalPayouts, totalPayouts, payoutRatio, warning } = profitCheck
  const pct = Math.round(payoutRatio * 100)
  return (
    <div className={`rounded-2xl border p-4 shadow-sm ${warning ? 'border-warning-200 bg-warning-50' : 'border-neutral-100 bg-white'}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-neutral-800">Profit check</h3>
        {warning && (
          <span className="rounded-full bg-warning-200 px-2 py-0.5 text-[10px] font-bold text-warning-800">
            Payouts exceed 70% of revenue
          </span>
        )}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm lg:grid-cols-4">
        <div>
          <p className="text-[10px] uppercase text-neutral-400">Revenue</p>
          <p className="font-bold text-success-600">{formatCurrency(totalRevenue)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase text-neutral-400">Total payouts</p>
          <p className={`font-bold ${warning ? 'text-warning-700' : 'text-neutral-700'}`}>{formatCurrency(totalPayouts)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase text-neutral-400">Net</p>
          <p className="font-bold text-primary-700">{formatCurrency(totalRevenue - totalPayouts)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase text-neutral-400">Payout ratio</p>
          <p className={`font-bold ${warning ? 'text-warning-700' : 'text-neutral-700'}`}>{pct}%</p>
        </div>
      </div>
      <div className="mt-3 space-y-1 text-xs text-neutral-500">
        <p>Task payments: {formatCurrency(taskPayouts)}</p>
        <p>Bonuses paid: {formatCurrency(bonusPayouts)}</p>
        <p>Referral commissions: {formatCurrency(referralPayouts)}</p>
        <p>Withdrawals paid: {formatCurrency(withdrawalPayouts)}</p>
      </div>
    </div>
  )
}
