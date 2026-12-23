import { Link } from 'react-router-dom'
import { ChevronRight, X } from 'lucide-react'
import { formatCurrency } from '../../utils/formatCurrency.js'

export default function BalanceBreakdownSheet({ open, onClose, wallet }) {
  if (!open) return null
  const rows = [
    ['Approved Task Payments', wallet.approvedTaskPayments],
    ['Pending Task Payments', wallet.pendingTaskPayments],
    ['Bonus Amount', wallet.bonusAmount],
    ['Referral Commission', wallet.referralCommission],
  ]
  const total = rows.reduce((sum, [, value]) => sum + Number(value || 0), 0)
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={onClose}><section className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl" onClick={(event) => event.stopPropagation()}><div className="flex items-center justify-between"><h2 className="font-heading text-lg font-bold text-neutral-800">Review Balance</h2><button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full bg-neutral-100 text-neutral-500"><X size={17} /></button></div><div className="mt-4 space-y-3">{rows.map(([label, value]) => <div key={label} className="flex justify-between text-sm"><span className="text-neutral-500">{label}</span><span className="font-semibold text-neutral-800">{formatCurrency(value)}</span></div>)}<div className="border-t border-neutral-100 pt-3"><div className="flex justify-between font-heading font-bold text-primary-700"><span>Total</span><span>{formatCurrency(total)}</span></div></div></div><Link to="/transactions" onClick={onClose} className="mt-5 flex items-center justify-between rounded-xl bg-primary-50 px-4 py-3 text-sm font-semibold text-primary-700">View all transactions <ChevronRight size={17} /></Link></section></div>
}
