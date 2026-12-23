/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import { ArrowRightLeft, Ban, ExternalLink } from 'lucide-react'
import StatusBadge from '../../common/StatusBadge.jsx'
import Button from '../../ui/Button.jsx'
import AuditNote from '../AuditNote.jsx'
import { formatCurrency } from '../../../utils/formatCurrency.js'
import { formatDate } from '../../../utils/formatDate.js'
import { TYPE_LABELS, referenceHref } from '../../../utils/transactionOptions.js'

const reversalBlockedReason = (tx) => {
  if (tx.reversed) return 'A reversing entry already exists for this transaction.'
  if (tx.type === 'reversal') return 'Reversal entries cannot be reversed.'
  if (tx.status !== 'credited') return 'Only credited entries can be reversed.'
  return null
}

export default function TransactionDetail({ tx, onReverse, onOpenTransaction, loading }) {
  if (!tx) return null

  const blockedReason = reversalBlockedReason(tx)
  const referenceLink = referenceHref(tx)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-xs text-neutral-500">{tx.id}</p>
          <p className="mt-1 text-sm font-semibold text-neutral-800">{TYPE_LABELS[tx.type] || tx.type}</p>
        </div>
        <StatusBadge status={tx.status} />
      </div>

      <div className="space-y-2 rounded-xl bg-neutral-50 p-4 text-sm">
        <Row label="User" value={`${tx.userName} (${tx.userEmail})`} />
        <Row label="Direction" value={tx.direction === 'credit' ? 'Credit (+)' : 'Debit (-)'} tone={tx.direction === 'credit' ? 'text-success-600' : 'text-error-600'} />
        <Row label="Amount" value={formatCurrency(tx.amount)} />
        <Row label="Date" value={formatDate(tx.date, { hour: '2-digit', minute: '2-digit' })} />
        <Row label="Unique key" value={tx.uniqueKey} mono />
        <Row label="Reference" value={tx.reference} mono />
        {tx.reason && <Row label="Reason" value={tx.reason} />}
      </div>

      <div className="space-y-2 rounded-xl border border-neutral-100 p-4 text-sm">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-neutral-500">Linked records</p>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-neutral-500">User</span>
          <Link to={`/admin/users/${tx.userId}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary-700 hover:underline">
            {tx.userName} <ExternalLink size={12} />
          </Link>
        </div>
        {referenceLink && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-neutral-500">Source record</span>
            <Link to={referenceLink} className="inline-flex items-center gap-1 font-mono text-sm font-medium text-primary-700 hover:underline">
              {tx.reference} <ExternalLink size={12} />
            </Link>
          </div>
        )}
        {tx.reversalOf && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-neutral-500">Reversal of</span>
            <button type="button" onClick={() => onOpenTransaction(tx.reversalOf)} className="font-mono text-sm font-medium text-primary-700 hover:underline">
              {tx.reversalOf}
            </button>
          </div>
        )}
        {tx.reversedBy && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-neutral-500">Reversed by</span>
            <button type="button" onClick={() => onOpenTransaction(tx.reversedBy)} className="font-mono text-sm font-medium text-primary-700 hover:underline">
              {tx.reversedBy}
            </button>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-neutral-100 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">Rule snapshot at time</p>
        {tx.ruleSnapshot && (
          <div className="space-y-1 text-xs text-neutral-600">
            {Object.entries(tx.ruleSnapshot).map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span>{k}</span>
                <span className="font-medium text-neutral-700">{String(v)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {blockedReason ? (
        <div className="flex items-center gap-2 rounded-xl bg-warning-50 p-3 text-xs text-warning-700">
          <Ban size={14} /> {blockedReason}
        </div>
      ) : (
        <div className="space-y-3">
          <AuditNote />
          <Button variant="outline" className="w-full" loading={loading} onClick={onReverse}>
            <ArrowRightLeft size={14} /> Create reversing entry
          </Button>
        </div>
      )}
    </div>
  )
}

function Row({ label, value, tone, mono }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs text-neutral-500">{label}</span>
      <span className={`text-sm font-medium ${tone || 'text-neutral-700'} ${mono ? 'font-mono' : ''}`}>{value || '—'}</span>
    </div>
  )
}
