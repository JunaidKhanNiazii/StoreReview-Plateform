/* eslint-disable react/prop-types */
import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge.jsx'
import formatCurrency from '../../utils/formatCurrency.js'

export default function SubmitResult({ payment, bonus, platformId }) {
  const total = Number(payment) + Number(bonus || 0)
  return <section className="rounded-3xl border border-success-200 bg-white p-5 text-center shadow-[0_5px_18px_rgba(25,104,220,0.07)]"><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success-50 text-success-600"><Check size={34} /></div><h2 className="mt-3 font-heading text-2xl font-bold text-primary-950">Review submitted</h2><div className="mt-2 flex items-center justify-center gap-2 text-sm text-neutral-600">Payment pending verification <StatusBadge status="pending" /></div><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-neutral-500">Your payment of {formatCurrency(total)} is pending verification. It will be added to your wallet after approval.</p><div className="mt-5 rounded-2xl bg-primary-50 p-4 text-left text-sm"><div className="flex justify-between text-neutral-600"><span>Task payment</span><strong>{formatCurrency(payment)}</strong></div>{Number(bonus) > 0 && <div className="mt-2 flex justify-between text-success-700"><span>Bonus</span><strong>+{formatCurrency(bonus)}</strong></div>}<div className="mt-3 flex justify-between border-t border-primary-100 pt-3 font-bold text-primary-950"><span>Total</span><strong>{formatCurrency(total)}</strong></div></div><div className="mt-5 grid gap-2 sm:grid-cols-2"><Link to={`/tasks/platform/${platformId}`} className="rounded-2xl bg-primary-gradient px-4 py-3 text-sm font-bold text-white">Review another store</Link><Link to="/transactions" className="rounded-2xl border-2 border-primary-700 px-4 py-3 text-sm font-bold text-primary-700">View Transactions</Link></div></section>
}
