/* eslint-disable react/prop-types */
import { PACKAGE_NAMES } from '../../../api/admin/referralRules.api.js'

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function MatrixEditor({ matrix, levels, onChange }) {
  const handleCell = (level, packageName, value) => {
    const next = { ...matrix, [level]: { ...matrix[level], [packageName]: Number(value) || 0 } }
    onChange(next)
  }

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-neutral-800">Commission matrix</h3>
      <p className="mt-1 text-xs text-neutral-500">Enter Rs. per referred user. 0 means no commission for that package at that level.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold text-neutral-600">Level</th>
              {PACKAGE_NAMES.map((name) => (
                <th key={name} className="px-3 py-2 text-right text-xs font-semibold text-neutral-600">{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: levels }, (_, i) => i + 1).map((level) => (
              <tr key={level}>
                <td className="border-t border-neutral-100 px-3 py-2 text-sm font-medium text-neutral-800">Level {level}</td>
                {PACKAGE_NAMES.map((name) => (
                  <td key={name} className="border-t border-neutral-100 px-3 py-2 text-right">
                    <input
                      type="number"
                      min="0"
                      value={matrix[level]?.[name] ?? 0}
                      onChange={(event) => handleCell(level, name, event.target.value)}
                      className="h-9 w-24 rounded-lg border border-neutral-200 px-2 text-right text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-neutral-500">{formatRs(0)} = no commission for that cell.</p>
    </section>
  )
}
