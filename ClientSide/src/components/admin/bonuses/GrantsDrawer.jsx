/* eslint-disable react/prop-types */
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import StatusBadge from '../../common/StatusBadge.jsx'
import Button from '../../ui/Button.jsx'
import ReasonDialog from '../ReasonDialog.jsx'
import bonusesApi from '../../../api/admin/bonuses.api.js'

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function GrantsDrawer({ open, bonus, grants, totalPaid, onClose, onRevoked }) {
  const [revokeTarget, setRevokeTarget] = useState(null)

  const revokeMutation = useMutation({
    mutationFn: ({ grantId, reason }) => bonusesApi.revoke(bonus.id, grantId, reason),
    onSuccess: () => {
      onRevoked()
      setRevokeTarget(null)
      toast.success('Grant revoked')
    },
    onError: (error) => toast.error(error.message || 'Unable to revoke'),
  })

  return (
    <>
      <div className="space-y-4">
        <section className="rounded-xl border border-neutral-100 p-4">
          <h3 className="text-sm font-semibold text-neutral-800">{bonus?.name}</h3>
          <div className="mt-2 flex justify-between text-sm">
            <span className="text-neutral-500">Total paid</span>
            <span className="font-semibold text-neutral-800">{formatRs(totalPaid)}</span>
          </div>
          <div className="mt-1 flex justify-between text-sm">
            <span className="text-neutral-500">Grants</span>
            <span className="font-medium text-neutral-800">{grants.length}</span>
          </div>
        </section>

        {grants.length === 0 ? (
          <p className="rounded-xl bg-neutral-50 p-4 text-sm text-neutral-500">No grants yet.</p>
        ) : (
          <ul className="space-y-2">
            {grants.map((grant) => (
              <li key={grant.id} className="rounded-xl border border-neutral-100 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-800">{grant.userName}</p>
                    <p className="text-xs text-neutral-500">
                      {new Date(grant.date).toLocaleDateString()} · {formatRs(grant.amount)} · expires {new Date(grant.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={grant.status} />
                </div>
                {grant.status === 'granted' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2 text-error-600"
                    disabled={revokeMutation.isPending}
                    onClick={() => setRevokeTarget(grant)}
                  >
                    Revoke
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ReasonDialog
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={(reason) => revokeTarget && revokeMutation.mutate({ grantId: revokeTarget.id, reason })}
        title="Revoke bonus grant"
        message={`Revoke ${revokeTarget?.userName}'s grant of ${formatRs(revokeTarget?.amount)}? The amount is reversed via a ledger entry.`}
        loading={revokeMutation.isPending}
      />
    </>
  )
}
