/* eslint-disable react/prop-types */
import { Info } from 'lucide-react'

export default function RulesExplainer() {
  const items = [
    { label: 'Fixed', text: 'Credited once when conditions are met.' },
    { label: 'Task-Based', text: 'Extra amount added on top of eligible tasks.' },
    { label: 'Time-limited', text: 'Expires automatically after the duration and the user is notified.' },
    { label: 'Duplicates', text: 'Blocked per user and per bonus.' },
  ]
  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
      <p className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
        <Info size={16} className="text-primary-600" /> How bonuses work
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item.label} className="rounded-xl bg-neutral-50 p-3">
            <p className="text-sm font-semibold text-neutral-800">{item.label}</p>
            <p className="mt-0.5 text-xs text-neutral-600">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
