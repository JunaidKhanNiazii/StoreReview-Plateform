/* eslint-disable react/prop-types */
import { formatCurrency } from '../../utils/formatCurrency.js'

export default function CommissionSummary({ stats }) {
  return <section className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-[0_4px_18px_rgba(0,87,255,0.05)]"><div className="grid grid-cols-2 gap-4"><div><p className="text-xs font-semibold text-neutral-500">Total Earned</p><p className="mt-1 font-heading text-lg font-bold text-success-600">{formatCurrency(stats?.totalEarned)}</p><p className="mt-0.5 text-[10px] text-neutral-500">Credited commissions</p></div><div className="border-l border-neutral-100 pl-4"><p className="text-xs font-semibold text-neutral-500">Pending</p><p className="mt-1 font-heading text-lg font-bold text-warning-600">{formatCurrency(stats?.pendingCommission)}</p><p className="mt-0.5 text-[10px] text-neutral-500">Pending + awaiting approval</p></div></div><p className="mt-3 border-t border-neutral-100 pt-3 text-[11px] leading-relaxed text-neutral-500">Commission is released after the member verifies email and admin approves.</p></section>
}
