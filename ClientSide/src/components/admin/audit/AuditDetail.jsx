/* eslint-disable react/prop-types */
import { formatDate } from '../../../utils/formatDate.js'
import ActionChip from './ActionChip.jsx'
import EntityCell from './EntityCell.jsx'
import AuditDiff from './AuditDiff.jsx'

export default function AuditDetail({ entry }) {
  if (!entry) return null
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs text-neutral-500">{entry.id}</p>
          <p className="mt-0.5 text-sm font-bold text-neutral-800">{entry.action}</p>
        </div>
        <ActionChip type={entry.actionType} />
      </div>

      <dl className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <dt className="text-neutral-400">Admin</dt>
          <dd className="font-semibold text-neutral-700">{entry.who}</dd>
        </div>
        <div>
          <dt className="text-neutral-400">Date / time</dt>
          <dd className="font-semibold text-neutral-700">{formatDate(entry.createdAt, { hour: 'numeric', minute: '2-digit' })}</dd>
        </div>
        <div>
          <dt className="text-neutral-400">Entity type</dt>
          <dd className="font-semibold text-neutral-700">{entry.entityType}</dd>
        </div>
        <div>
          <dt className="text-neutral-400">Entity ID</dt>
          <dd className="font-mono text-neutral-700">{entry.entityId ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-neutral-400">IP address</dt>
          <dd className="font-mono text-neutral-700">{entry.ip ?? '—'}</dd>
        </div>
      </dl>

      <div>
        <p className="mb-2 text-xs font-bold uppercase text-neutral-500">Changes</p>
        <AuditDiff before={entry.before} after={entry.after} />
      </div>
    </div>
  )
}
