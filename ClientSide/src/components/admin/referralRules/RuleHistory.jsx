/* eslint-disable react/prop-types */
import { History } from 'lucide-react'

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function RuleHistory({ history }) {
  if (!history.length) return null
  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
        <History size={16} className="text-primary-600" /> Rule history
      </h3>
      <p className="mt-1 text-xs text-neutral-500">Existing referral records keep their snapshot and are not affected by new versions.</p>
      <ul className="mt-4 space-y-3">
        {history.map((version) => (
          <li key={version.version} className="rounded-xl border border-neutral-100 p-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-neutral-800">Version {version.version}</p>
              <p className="text-xs text-neutral-500">{version.date} · {version.who}</p>
            </div>
            {version.changedCells.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {version.changedCells.map((cell, index) => (
                  <li key={`${version.version}-${index}`} className="text-xs text-neutral-600">
                    Level {cell.level} / {cell.package}: {formatRs(cell.from)} to {formatRs(cell.to)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-xs text-neutral-500">{version.note || 'No cell changes recorded.'}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
