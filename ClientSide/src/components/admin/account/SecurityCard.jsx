import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { LogIn, MonitorSmartphone } from 'lucide-react'
import accountApi from '../../../api/admin/account.api.js'
import Button from '../../ui/Button.jsx'
import Skeleton from '../../ui/Skeleton.jsx'
import ConfirmDialog from '../../common/ConfirmDialog.jsx'
import AuditNote from '../AuditNote.jsx'
import { formatRelativeTime } from '../../../utils/formatRelativeTime.js'
import { formatDate } from '../../../utils/formatDate.js'

function ErrorNotice({ message, onRetry }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-xl bg-error-50 p-3">
      <p className="text-sm text-error-700">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

export default function SecurityCard({ account }) {
  const queryClient = useQueryClient()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const sessionsQuery = useQuery({ queryKey: ['admin', 'sessions'], queryFn: accountApi.getSessions })

  const logoutMutation = useMutation({
    mutationFn: accountApi.logoutOtherSessions,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'sessions'] })
      setConfirmOpen(false)
      toast.success('Logged out of other devices')
    },
    onError: () => toast.error('Unable to log out other devices'),
  })

  const otherSessions = sessionsQuery.data?.filter((session) => !session.current) ?? []

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h2 className="font-heading text-base font-bold text-neutral-800">Security</h2>

      <div className="mt-4 rounded-xl bg-neutral-50 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
          <LogIn size={16} className="text-primary-600" />
          Last login
        </p>
        {account.lastLogin ? (
          <dl className="mt-2 grid grid-cols-[72px_1fr] gap-y-1 text-sm">
            <dt className="text-neutral-500">Date</dt>
            <dd className="text-neutral-800">
              {formatDate(account.lastLogin.at)} ({formatRelativeTime(account.lastLogin.at)})
            </dd>
            <dt className="text-neutral-500">IP</dt>
            <dd className="text-neutral-800">{account.lastLogin.ip}</dd>
            <dt className="text-neutral-500">Device</dt>
            <dd className="text-neutral-800">{account.lastLogin.device}</dd>
          </dl>
        ) : (
          <p className="mt-2 text-sm text-neutral-500">No login recorded yet.</p>
        )}
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-neutral-800">Active sessions</p>
          <Button
            variant="outline"
            size="sm"
            disabled={otherSessions.length === 0}
            onClick={() => setConfirmOpen(true)}
          >
            Logout from all other devices
          </Button>
        </div>

        <div className="mt-3 space-y-2">
          {sessionsQuery.isPending && (
            <>
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </>
          )}
          {sessionsQuery.isError && (
            <ErrorNotice message="Could not load active sessions." onRetry={() => sessionsQuery.refetch()} />
          )}
          {sessionsQuery.data?.map((session) => (
            <div key={session.id} className="flex items-start gap-3 rounded-xl border border-neutral-100 p-3">
              <MonitorSmartphone size={20} className="mt-0.5 shrink-0 text-neutral-500" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-neutral-800">{session.device}</p>
                  {session.current && (
                    <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700">
                      This device
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-500">
                  {session.ip} · Last active {formatRelativeTime(session.lastActiveAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-neutral-100 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p id="two-factor-label" className="text-sm font-semibold text-neutral-800">
              Two-factor authentication
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Adds a one-time code at sign-in. This will be available in a future update.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-600">
              Coming soon
            </span>
            <button
              type="button"
              role="switch"
              aria-checked="false"
              aria-labelledby="two-factor-label"
              disabled
              className="relative inline-flex h-6 w-11 shrink-0 cursor-not-allowed items-center rounded-full bg-neutral-200 opacity-60"
            >
              <span className="inline-block h-5 w-5 translate-x-0.5 rounded-full bg-white shadow" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <AuditNote text="Logging out other devices is logged." />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => logoutMutation.mutate()}
        loading={logoutMutation.isPending}
        title="Log out of other devices?"
        message={`This will sign out ${otherSessions.length} other session${otherSessions.length === 1 ? '' : 's'}. This device will stay signed in.`}
      />
    </section>
  )
}
