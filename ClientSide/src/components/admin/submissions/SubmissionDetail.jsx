import { CheckCircle2, XCircle, Flag, AlertTriangle } from 'lucide-react'
import StatusBadge from '../../common/StatusBadge.jsx'

const formatTime = (seconds) => `${Math.floor(seconds / 60)}m ${seconds % 60}s`

const FLAG_LABELS = {
  duplicate_review_text: 'Duplicate review text',
  same_ip_other_user: 'Same IP as another user',
  too_fast: 'Completed too fast',
}

function Stars({ value }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= value ? 'text-warning-500' : 'text-neutral-300'}>
          ★
        </span>
      ))}
    </span>
  )
}

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-3 py-2 text-sm">
      <span className="text-neutral-500">{label}</span>
      <span className="text-right font-medium text-neutral-800">{children}</span>
    </div>
  )
}

export default function SubmissionDetail({ submission, otherSubmissions = [], onApprove, onReject, loading }) {
  const session = submission.session
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <StatusBadge status={submission.status} />
        <span className="text-xs text-neutral-500">ID {submission.id}</span>
      </div>

      {submission.flags.length > 0 && (
        <div className="rounded-xl bg-warning-50 p-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-warning-700">
            <Flag size={14} /> Flags
          </p>
          <ul className="mt-1.5 space-y-1">
            {submission.flags.map((flag) => (
              <li key={flag} className="flex items-center gap-1.5 text-xs text-warning-700">
                <AlertTriangle size={12} /> {FLAG_LABELS[flag] || flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">User</h3>
        <Row label="Name">{submission.user.name}</Row>
        <Row label="Email">{submission.user.email}</Row>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Store & task</h3>
        <Row label="Store">{submission.store.name}</Row>
        <Row label="Platform">{submission.store.platformName}</Row>
        <Row label="Task type"><span className="capitalize">{submission.taskType}</span></Row>
        <Row label="Rating"><Stars value={submission.rating} /></Row>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Review text</h3>
        <p className="mt-2 text-sm text-neutral-600">{submission.reviewText}</p>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Session proof</h3>
        <ul className="mt-2 space-y-1.5">
          {session.checks.map((check) => (
            <li key={check.label} className="flex items-center gap-2 text-sm">
              {check.passed ? (
                <CheckCircle2 size={16} className="text-success-500" />
              ) : (
                <XCircle size={16} className="text-error-500" />
              )}
              <span className={check.passed ? 'text-neutral-700' : 'text-error-600'}>{check.label}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1 border-t border-neutral-100 pt-3 text-xs text-neutral-500">
          <p>Started: {new Date(session.startedAt).toLocaleString()}</p>
          <p>Time spent: {formatTime(session.timeSpentSeconds)}</p>
          {session.videoWatchedPercent !== null && <p>Video watched: {session.videoWatchedPercent}%</p>}
          <p>Link opened: {session.linkOpenedAt ? new Date(session.linkOpenedAt).toLocaleString() : 'Not opened'}</p>
          {session.timeAwaySeconds > 0 && <p className="text-error-600">Time away: {session.timeAwaySeconds}s</p>}
        </div>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Payment breakdown</h3>
        <Row label="Task payment">Rs. {submission.payment.toLocaleString()}</Row>
        <Row label="Bonus">Rs. {submission.bonus.toLocaleString()}</Row>
        <div className="mt-1 flex justify-between border-t border-neutral-100 pt-2 text-sm font-semibold">
          <span className="text-neutral-700">Total</span>
          <span className="text-neutral-800">Rs. {submission.total.toLocaleString()}</span>
        </div>
        <p className="mt-2 text-xs text-neutral-500">Rule snapshot: min rating {submission.ruleSnapshot.minRating}, min time {submission.ruleSnapshot.minTimeSeconds}s</p>
      </section>

      {otherSubmissions.length > 0 && (
        <section className="rounded-xl border border-neutral-100 p-4">
          <h3 className="text-sm font-semibold text-neutral-800">Other submissions today</h3>
          <ul className="mt-2 space-y-1">
            {otherSubmissions.map((other) => (
              <li key={other.id} className="flex items-center justify-between text-xs">
                <span className="text-neutral-600">{other.store.name}</span>
                <StatusBadge status={other.status} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {submission.status === 'pending' && (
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
