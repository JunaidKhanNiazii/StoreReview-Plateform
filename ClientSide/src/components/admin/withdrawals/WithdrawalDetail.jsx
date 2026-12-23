/* eslint-disable react/prop-types */
import toast from 'react-hot-toast'
import { AlertTriangle, Copy, Flag, ImageIcon } from 'lucide-react'
import StatusBadge from '../../common/StatusBadge.jsx'
import Button from '../../ui/Button.jsx'
import { copyToClipboard } from '../../../utils/copyToClipboard.js'

const FLAG_LABELS = {
  first_withdrawal: 'First withdrawal',
  above_80_percent_earnings: 'Amount above 80% of lifetime earnings',
  shared_account: 'Account used by another user',
}

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-3 py-2 text-sm">
      <span className="text-neutral-500">{label}</span>
      <span className="text-right font-medium text-neutral-800">{children}</span>
    </div>
  )
}

export default function WithdrawalDetail({ withdrawal, onApprove, onReject, onOpenProof, loading }) {
  const isPending = withdrawal.status === 'pending'
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <StatusBadge status={withdrawal.status} />
        <span className="text-xs text-neutral-500">{withdrawal.requestId}</span>
      </div>

      {withdrawal.flags.length > 0 && (
        <div className="rounded-xl bg-warning-50 p-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-warning-700">
            <Flag size={14} /> Flags
          </p>
          <ul className="mt-1.5 space-y-1">
            {withdrawal.flags.map((flag) => (
              <li key={flag} className="flex items-center gap-1.5 text-xs text-warning-700">
                <AlertTriangle size={12} /> {FLAG_LABELS[flag] || flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">User</h3>
        <Row label="Name">{withdrawal.user.name}</Row>
        <Row label="Email">{withdrawal.user.email}</Row>
        <Row label="Current balance">{formatRs(withdrawal.currentBalance)}</Row>
        <Row label="Balance held">{formatRs(withdrawal.heldAmount)}</Row>
        <Row label="Lifetime earnings">{formatRs(withdrawal.lifetimeEarnings)}</Row>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Account (as requested)</h3>
        <Row label="Method">{withdrawal.method}</Row>
        <Row label="Account title">{withdrawal.accountTitle}</Row>
        <Row label="Account number">{withdrawal.accountNumber}</Row>
        <Row label="Amount">{formatRs(withdrawal.amount)}</Row>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" onClick={() => copyToClipboard(withdrawal.accountNumber, 'Account number')}>
            <Copy size={14} /> Copy account number
          </Button>
          <Button variant="outline" size="sm" onClick={() => copyToClipboard(withdrawal.amount, 'Amount')}>
            <Copy size={14} /> Copy amount
          </Button>
        </div>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Recent withdrawals</h3>
        <ul className="mt-2 space-y-2">
          {withdrawal.recentForUser.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between text-xs">
              <span className="text-neutral-600">
                {formatRs(entry.amount)} · {new Date(entry.requestedAt).toLocaleDateString()}
              </span>
              <StatusBadge status={entry.status} />
            </li>
          ))}
        </ul>
      </section>

      {withdrawal.status === 'completed' && (
        <section className="rounded-xl border border-success-100 bg-success-50 p-4">
          <h3 className="text-sm font-semibold text-success-700">Payout</h3>
          <Row label="Transaction ID">{withdrawal.adminTransactionId}</Row>
          <Row label="Paid on">{new Date(withdrawal.paidAt).toLocaleString()}</Row>
          {withdrawal.note && <Row label="Note">{withdrawal.note}</Row>}
          {withdrawal.proof && (
            <Button variant="outline" size="sm" className="mt-3 w-full" onClick={onOpenProof}>
              <ImageIcon size={14} /> View proof
            </Button>
          )}
        </section>
      )}

      {withdrawal.status === 'rejected' && (
        <section className="rounded-xl border border-error-100 bg-error-50 p-4">
          <h3 className="text-sm font-semibold text-error-700">Rejected</h3>
          <p className="mt-2 text-sm text-error-700">{withdrawal.rejectReason}</p>
        </section>
      )}

      {isPending && (
        <div className="flex gap-2">
          <Button variant="primary" className="flex-1" loading={loading} disabled={loading} onClick={onApprove}>
            Mark as paid
          </Button>
          <Button variant="danger" className="flex-1" disabled={loading} onClick={onReject}>
            Reject
          </Button>
        </div>
      )}
    </div>
  )
}
