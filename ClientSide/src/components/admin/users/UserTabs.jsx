/* eslint-disable react/prop-types */
import { useState } from 'react'
import DataTable from '../DataTable.jsx'
import StatusBadge from '../../common/StatusBadge.jsx'
import { formatDate } from '../../../utils/formatDate.js'
import { formatRelativeTime } from '../../../utils/formatRelativeTime.js'
import { formatCurrency } from '../../../utils/formatCurrency.js'

const TYPE_LABELS = {
  task_payment: 'Task payment',
  task_bonus: 'Task bonus',
  bonus: 'Bonus',
  referral_commission: 'Referral commission',
  package_purchase: 'Package purchase',
  withdrawal: 'Withdrawal',
  withdrawal_refund: 'Withdrawal refund',
  admin_adjustment: 'Admin adjustment',
  reversal: 'Reversal',
  earning: 'Earning',
}

export function UserPackageTab({ user }) {
  if (!user.activePackage) {
    return <div className="rounded-xl border border-neutral-100 bg-white p-4 text-sm text-neutral-500">No active package.</div>
  }
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-neutral-100 bg-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-neutral-800">{user.activePackage.name}</p>
            <p className="text-xs text-neutral-500">Investment: {formatCurrency(user.activePackage.investment)} · Daily: {formatCurrency(user.activePackage.dailyEarning)}</p>
          </div>
          <StatusBadge status={user.activePackage.expired ? 'expired' : 'active'} />
        </div>
        <p className="mt-2 text-xs text-neutral-500">Started {formatDate(user.activePackage.startDate)} · Expires {formatDate(user.activePackage.expiryDate)}</p>
      </div>
      <div className="rounded-xl border border-neutral-100 bg-white p-4">
        <p className="mb-2 text-sm font-semibold text-neutral-700">Package request history</p>
        {user.packageHistory && user.packageHistory.length > 0 ? (
          <div className="space-y-2">
            {user.packageHistory.map((req) => (
              <div key={req.id} className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2 text-xs">
                <span className="font-medium text-neutral-700">{req.id}</span>
                <StatusBadge status={req.status} />
                <span className="text-neutral-500">{formatDate(req.createdAt || req.date)}</span>
              </div>
            ))}
          </div>
        ) : <p className="text-xs text-neutral-500">No package requests.</p>}
      </div>
    </div>
  )
}

export function UserTransactionsTab({ user }) {
  const [typeFilter, setTypeFilter] = useState('all')
  const columns = [
    { key: 'date', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.date)}</span> },
    { key: 'type', label: 'Type', render: (r) => <span className="text-sm text-neutral-700">{TYPE_LABELS[r.type] || r.type}</span> },
    { key: 'direction', label: 'Direction', render: (r) => <span className={r.direction === 'credit' ? 'text-xs font-semibold text-success-600' : 'text-xs font-semibold text-error-600'}>{r.direction === 'credit' ? '+' : '-'}{formatCurrency(r.amount)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'reference', label: 'Reference', render: (r) => <span className="font-mono text-xs text-neutral-500">{r.reference || '—'}</span> },
  ]
  const rows = (user.transactions || []).filter((tx) => typeFilter === 'all' || tx.type === typeFilter)
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <select
          aria-label="Filter by type"
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
          className="h-9 rounded-xl border-2 border-neutral-200 bg-white px-3 text-sm text-neutral-700 outline-none transition focus:border-primary-500"
        >
          <option value="all">All types</option>
          {Object.entries(TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <DataTable columns={columns} rows={rows} rowKey="id" pageSize={8} emptyTitle="No transactions" emptyDescription="No ledger entries match this filter." />
    </div>
  )
}

export function UserSubmissionsTab({ user }) {
  const columns = [
    { key: 'createdAt', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatRelativeTime(r.createdAt)}</span> },
    { key: 'store', label: 'Store', render: (r) => <span className="text-sm text-neutral-700">{r.store?.name || '—'}</span> },
    { key: 'taskType', label: 'Type', render: (r) => <span className="text-xs text-neutral-500">{r.taskType}</span> },
    { key: 'total', label: 'Amount', align: 'right', render: (r) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(r.total)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]
  return <DataTable columns={columns} rows={user.submissions || []} rowKey="id" pageSize={8} emptyTitle="No submissions" emptyDescription="This user has no task submissions." />
}

export function UserBonusesTab({ user }) {
  const columns = [
    { key: 'bonusName', label: 'Bonus', render: (r) => <span className="text-sm text-neutral-700">{r.bonusName}</span> },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true, render: (r) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(r.amount)}</span> },
    { key: 'date', label: 'Granted', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.date)}</span> },
    { key: 'expiresAt', label: 'Expires', render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.expiresAt)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]
  return <DataTable columns={columns} rows={user.bonusGrants || []} rowKey="id" pageSize={8} emptyTitle="No bonuses" emptyDescription="This user has no granted bonuses." />
}

export function UserReferralsTab({ user }) {
  const columns = [
    { key: 'createdAt', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.createdAt)}</span> },
    { key: 'newUser', label: 'New user', render: (r) => <span className="text-sm text-neutral-700">{r.newUser?.name || '—'}</span> },
    { key: 'level', label: 'Level', align: 'center', render: (r) => <span className="text-xs font-semibold text-neutral-600">L{r.level}</span> },
    { key: 'commission', label: 'Commission', align: 'right', render: (r) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(r.commission)}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]
  return <DataTable columns={columns} rows={user.referrals || []} rowKey="id" pageSize={8} emptyTitle="No referrals" emptyDescription="This user has no referral records." />
}

export function UserWithdrawalsTab({ user }) {
  const columns = [
    { key: 'requestedAt', label: 'Date', sortable: true, render: (r) => <span className="text-xs text-neutral-500">{formatDate(r.requestedAt)}</span> },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true, render: (r) => <span className="text-sm font-semibold text-neutral-800">{formatCurrency(r.amount)}</span> },
    { key: 'method', label: 'Method', render: (r) => <span className="text-xs text-neutral-500">{r.method}</span> },
    { key: 'accountNumber', label: 'Account', render: (r) => <span className="font-mono text-xs text-neutral-500">{r.accountNumber}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]
  return <DataTable columns={columns} rows={user.withdrawals || []} rowKey="id" pageSize={8} emptyTitle="No withdrawals" emptyDescription="This user has no withdrawal records." />
}

export function UserActivityTab({ user }) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-neutral-100 bg-white p-4">
        <p className="mb-2 text-sm font-semibold text-neutral-700">Audit entries</p>
        {user.auditEntries && user.auditEntries.length > 0 ? (
          <div className="space-y-2">
            {user.auditEntries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2 text-xs">
                <span className="font-medium text-neutral-700">{entry.action}</span>
                <span className="text-neutral-500">{formatRelativeTime(entry.createdAt)}</span>
              </div>
            ))}
          </div>
        ) : <p className="text-xs text-neutral-500">No audit entries.</p>}
      </div>
      <div className="rounded-xl border border-neutral-100 bg-white p-4">
        <p className="mb-2 text-sm font-semibold text-neutral-700">Login history</p>
        {user.loginHistory && user.loginHistory.length > 0 ? (
          <div className="space-y-2">
            {user.loginHistory.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2 text-xs">
                <span className="font-mono text-neutral-600">{entry.ip}</span>
                <StatusBadge status={entry.result === 'success' ? 'active' : 'blocked'} />
                <span className="text-neutral-500">{formatRelativeTime(entry.at)}</span>
              </div>
            ))}
          </div>
        ) : <p className="text-xs text-neutral-500">No login history.</p>}
      </div>
    </div>
  )
}
