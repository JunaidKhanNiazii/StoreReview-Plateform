/* eslint-disable react/prop-types */
import { AlertTriangle, Flag, Clock } from 'lucide-react'
import StatusBadge from '../../common/StatusBadge.jsx'
import Button from '../../ui/Button.jsx'

const FLAG_LABELS = {
  same_ip: 'Same IP',
  same_device: 'Same device',
  many_signups: 'Many signups in 24h',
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

export default function ReferralDetail({ referral, onApprove, onReject, loading }) {
  const isAwaiting = referral.status === 'awaiting_approval'
  const isPending = referral.status === 'pending'
  const sharedIp = referral.newUser.ip === referral.referrerIp
  const sharedDevice = referral.newUser.device === referral.referrerDevice

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <StatusBadge status={referral.status} />
        <span className="text-xs text-neutral-500">ID {referral.id}</span>
      </div>

      {isPending && (
        <div className="flex items-center gap-2 rounded-xl bg-neutral-100 p-3 text-sm text-neutral-700">
          <Clock size={16} /> Waiting for email verification
        </div>
      )}

      {referral.flags.length > 0 && (
        <div className="rounded-xl bg-warning-50 p-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-warning-700">
            <Flag size={14} /> Flags
          </p>
          <ul className="mt-1.5 space-y-1">
            {referral.flags.map((flag) => (
              <li key={flag} className="flex items-center gap-1.5 text-xs text-warning-700">
                <AlertTriangle size={12} /> {FLAG_LABELS[flag] || flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Referral chain</h3>
        <ol className="mt-2 space-y-2">
          {referral.chain.map((member) => (
            <li key={member.level} className="flex items-center justify-between text-sm">
              <span className="text-neutral-500">Level {member.level}</span>
              <span className="font-medium text-neutral-800">{member.name}</span>
            </li>
          ))}
        </ol>
        <div className="mt-3 border-t border-neutral-100 pt-3">
          <Row label="New user">{referral.newUser.name}</Row>
          <Row label="New user email">{referral.newUser.email}</Row>
          <Row label="Email verified">{referral.newUser.emailVerified ? 'Yes' : 'No'}</Row>
        </div>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Rule snapshot</h3>
        <Row label="Level">{referral.rule.level}</Row>
        <Row label="Referrer package">{referral.rule.package}</Row>
        <Row label="Commission rate">{referral.rule.percent}%</Row>
        <Row label="Commission amount">{formatRs(referral.rule.amount)}</Row>
        <Row label="Rule date">{referral.rule.date}</Row>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">IP and device</h3>
        <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
          <span />
          <span className="font-semibold text-neutral-500">Referrer</span>
          <span className="font-semibold text-neutral-500">New user</span>
          <span className="text-neutral-500">IP</span>
          <span className="font-mono text-neutral-800">{referral.referrerIp}</span>
          <span className={`font-mono ${sharedIp ? 'text-warning-700' : 'text-neutral-800'}`}>{referral.newUser.ip}</span>
          <span className="text-neutral-500">Device</span>
          <span className="font-mono text-neutral-800">{referral.referrerDevice}</span>
          <span className={`font-mono ${sharedDevice ? 'text-warning-700' : 'text-neutral-800'}`}>{referral.newUser.device}</span>
        </div>
        <Row label="Signups from this IP (24h)">{referral.signupsSameIp24h}</Row>
      </section>

      <section className="rounded-xl border border-neutral-100 p-4">
        <h3 className="text-sm font-semibold text-neutral-800">Commission</h3>
        <Row label="Amount">{formatRs(referral.commission)}</Row>
        {referral.status === 'credited' && <Row label="Reviewed">{new Date(referral.reviewedAt).toLocaleString()}</Row>}
        {referral.status === 'rejected' && (
          <div className="mt-2 rounded-xl bg-error-50 p-3 text-sm text-error-700">{referral.rejectReason}</div>
        )}
      </section>

      {isAwaiting && (
        <div className="flex gap-2">
          <Button variant="primary" className="flex-1" loading={loading} disabled={loading} onClick={onApprove}>
            Approve
          </Button>
          <Button variant="danger" className="flex-1" disabled={loading} onClick={onReject}>
            Reject
          </Button>
        </div>
      )}
    </div>
  )
}
