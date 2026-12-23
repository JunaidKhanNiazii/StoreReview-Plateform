/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import { Package, Wallet, Clock, ArrowRightLeft } from 'lucide-react'
import Button from '../../ui/Button.jsx'
import { formatCurrency } from '../../../utils/formatCurrency.js'

export default function TicketUserSummary({ user, reference }) {
  return (
    <div className="space-y-4 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">User</p>
        <Link to={`/admin/users/${user.id}`} className="mt-1 block text-sm font-bold text-primary-700 hover:underline">
          {user.name}
        </Link>
        <p className="text-xs text-neutral-500">{user.email}</p>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex items-center gap-2">
          <Package size={15} className="text-neutral-400" />
          <div>
            <dt className="text-[10px] uppercase text-neutral-400">Package</dt>
            <dd className="text-xs font-semibold text-neutral-700">{user.package || 'None'}</dd>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Wallet size={15} className="text-neutral-400" />
          <div>
            <dt className="text-[10px] uppercase text-neutral-400">Balance</dt>
            <dd className="text-xs font-semibold text-neutral-700">{formatCurrency(user.balance)}</dd>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={15} className="text-neutral-400" />
          <div>
            <dt className="text-[10px] uppercase text-neutral-400">Pending W/D</dt>
            <dd className="text-xs font-semibold text-neutral-700">{formatCurrency(user.pendingWithdrawals)}</dd>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ArrowRightLeft size={15} className="text-neutral-400" />
          <div>
            <dt className="text-[10px] uppercase text-neutral-400">Transactions</dt>
            <dd className="text-xs font-semibold text-neutral-700">{user.recentTransactions}</dd>
          </div>
        </div>
      </dl>

      <Link to={`/admin/users/${user.id}`} className="block">
        <Button variant="outline" size="sm" className="w-full">View user profile</Button>
      </Link>

      {reference && (
        <div className="border-t border-neutral-100 pt-3">
          <p className="text-[10px] uppercase text-neutral-400">Reference / Transaction ID</p>
          <p className="mt-1 break-all font-mono text-xs text-neutral-700">{reference}</p>
          {looksLikeTransaction(reference) && (
            <Link to={`/admin/transactions`} className="mt-1 inline-block text-xs font-semibold text-primary-700 hover:underline">
              View related transaction
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

const looksLikeTransaction = (ref) => Boolean(ref && /^tx_|wd_|txn-/i.test(ref))
