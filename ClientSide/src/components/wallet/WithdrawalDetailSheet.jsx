import { X, ExternalLink } from 'lucide-react'
import { formatCurrency } from '../../utils/formatCurrency.js'
import { formatDate } from '../../utils/formatDate.js'
import StatusBadge from '../common/StatusBadge.jsx'

export default function WithdrawalDetailSheet({ item, onClose }) {
  if (!item) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <section className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="font-heading text-lg font-bold text-neutral-800">Withdrawal details</h2><button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full bg-neutral-100 text-neutral-500"><X size={17} /></button></div>
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-primary-50 p-4"><span className="font-heading text-xl font-bold text-primary-700">{formatCurrency(item.amount)}</span><StatusBadge status={item.status === 'completed' ? 'approved' : item.status} /></div>
        <div className="mt-4 grid grid-cols-2 gap-3"><Field label="Method" value={item.method} /><Field label="Account number" value={item.accountNumber} /><Field label="Requested date" value={formatDate(item.requestedDate)} /><Field label="Request ID" value={item.requestId} /></div>
        {item.status === 'pending' && <p className="mt-4 rounded-xl bg-warning-50 p-3 text-xs font-medium text-warning-700">Under review</p>}
        {item.status === 'rejected' && <p className="mt-4 rounded-xl bg-error-50 p-3 text-xs font-medium text-error-700">{item.rejectReason || 'This request was rejected.'}</p>}
        {item.status === 'completed' && <div className="mt-4 space-y-2 rounded-xl bg-success-50 p-3 text-xs text-success-700"><p><strong>Admin transaction ID:</strong> {item.adminTransactionId}</p><p><strong>Paid on:</strong> {formatDate(item.paidOn)}</p>{item.proof && <a href={item.proof} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-semibold underline">View payment proof <ExternalLink size={12} /></a>}</div>}
      </section>
    </div>
  )
}

function Field({ label, value }) { return <div><p className="text-[11px] text-neutral-500">{label}</p><p className="mt-0.5 break-words text-sm font-semibold text-neutral-800">{value}</p></div> }
