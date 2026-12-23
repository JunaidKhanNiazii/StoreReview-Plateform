/* eslint-disable react/prop-types */
import { ShieldCheck, ShieldOff, Mail, KeyRound, ArrowLeft, Wallet } from 'lucide-react'
import StatusBadge from '../../common/StatusBadge.jsx'
import Badge from '../../ui/Badge.jsx'
import Button from '../../ui/Button.jsx'
import { formatDate } from '../../../utils/formatDate.js'
import { formatRelativeTime } from '../../../utils/formatRelativeTime.js'
import { copyToClipboard } from '../../../utils/copyToClipboard.js'

export default function UserDetailHeader({ user, onBack, onBlock, onUnblock, onVerify, onResetPassword, onAdjust, loading }) {
  return (
    <div className="space-y-4 rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="grid h-9 w-9 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100">
          <ArrowLeft size={18} />
        </button>
        <h2 className="font-heading text-lg font-bold text-neutral-800">User detail</h2>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-primary-50 text-xl font-bold text-primary-700">
          {user.name?.slice(0, 2).toUpperCase() || '?'}
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-xl font-bold text-neutral-800">{user.name}</h3>
            <StatusBadge status={user.status} />
            {user.emailVerified ? (
              <Badge color="success"><ShieldCheck size={12} className="mr-1" /> Verified</Badge>
            ) : (
              <Badge color="warning"><ShieldOff size={12} className="mr-1" /> Unverified</Badge>
            )}
          </div>
          <p className="text-sm text-neutral-500">{user.email}</p>
          <p className="text-sm text-neutral-500">{user.phone}</p>

          <div className="flex flex-wrap gap-x-6 gap-y-1 pt-1 text-xs text-neutral-500">
            <span>Referral code: <span className="font-semibold text-neutral-700">{user.referralCode}</span></span>
            {user.referredBy && <span>Referred by: <span className="font-semibold text-primary-700">{user.referredBy.name}</span></span>}
            <span>Joined: {formatDate(user.joinedAt)}</span>
            <span>Last login: {formatRelativeTime(user.lastLogin)}</span>
            <span>Last IP: <span className="font-mono">{user.lastIp}</span></span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-neutral-100 pt-4">
        {user.status === 'blocked' ? (
          <Button variant="outline" size="sm" loading={loading} onClick={onUnblock}>Unblock</Button>
        ) : (
          <Button variant="outline" size="sm" loading={loading} onClick={onBlock} className="text-error-600">Block</Button>
        )}
        {!user.emailVerified && (
          <Button variant="outline" size="sm" loading={loading} onClick={onVerify}>
            <Mail size={14} /> Verify email
          </Button>
        )}
        <Button variant="outline" size="sm" loading={loading} onClick={onResetPassword}>
          <KeyRound size={14} /> Reset password
        </Button>
        <Button variant="primary" size="sm" disabled={loading} onClick={onAdjust}>
          <Wallet size={14} /> Adjust balance
        </Button>
      </div>
    </div>
  )
}
