import { AlertTriangle, CheckCircle2, ImageOff } from 'lucide-react'
import StatusBadge from '../../common/StatusBadge.jsx'
import ImageViewer from '../ImageViewer.jsx'

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-3 py-2 text-sm">
      <span className="text-neutral-500">{label}</span>
      <span className="text-right font-medium text-neutral-800">{children}</span>
    </div>
  )
}

export default function PackageRequestDetail({ request, duplicateTxn, duplicateSender, amountMatches, onApprove, onReject, loading, onOpenImage }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <StatusBadge status={request.status} />
        <span className="text-xs text-neutral-500">ID {request.id}</span>
      </div>

      {(duplicateTxn || duplicateSender) && (
        <div className="space-y-2 rounded-xl bg-warning-50 p-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-warning-700">
            <AlertTriangle size={14} /> Warnings
          </p>
          {duplicateTxn && <p className="text-xs text-warning-700">Transaction ID has been used on another request.</p>}
          {duplicateSender && <p className="text-xs text-warning-700">Sender number matches another user's account.</p>}
        </div>
      )}

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">User</h3>
        <Row label="Name">{request.user.name}</Row>
        <Row label="Email">{request.user.email}</Row>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Package</h3>
        <Row label="Requested">{request.requestedPackage.name}</Row>
        {request.currentPackage && <Row label="Current">{request.currentPackage.name}</Row>}
        <Row label="Upgrade">{request.isUpgrade ? 'Yes' : 'No'}</Row>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Payment</h3>
        <Row label="Amount to pay">Rs. {request.amountToPay.toLocaleString()}</Row>
        <Row label="Method">{request.method.name}</Row>
        <Row label="Transaction ID">{request.transactionId}</Row>
        <Row label="Sender number">{request.senderNumber}</Row>
        <div className="mt-2 flex items-center gap-1.5 text-xs">
          {amountMatches ? (
            <>
              <CheckCircle2 size={14} className="text-success-500" />
              <span className="text-success-700">Amount matches package price</span>
            </>
          ) : (
            <>
              <AlertTriangle size={14} className="text-warning-500" />
              <span className="text-warning-700">Amount does not match package price</span>
            </>
          )}
        </div>
      </section>

      {request.screenshot && (
        <section className="rounded-xl border border-neutral-100 p-4">
          <h3 className="text-sm font-semibold text-neutral-800">Screenshot</h3>
          <button type="button" onClick={onOpenImage} className="mt-2 block">
            <img src={request.screenshot} alt="Payment proof" className="w-full rounded-lg object-cover" />
          </button>
        </section>
      )}

      {request.status === 'pending' && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onApprove}
            disabled={loading}
            className="flex-1 rounded-xl bg-success-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-success-600 disabled:opacity-60"
          >
            {loading ? 'Processing…' : 'Approve'}
          </button>
          <button
            type="button"
            onClick={onReject}
            disabled={loading}
            className="flex-1 rounded-xl bg-error-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-error-600 disabled:opacity-60"
          >
            Reject
          </button>
        </div>
      )}
    </div>
  )
}
