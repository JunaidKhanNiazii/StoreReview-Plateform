import { Check } from 'lucide-react'

export default function BonusRulesList({ rules = [] }) {
  if (rules.length === 0) {
    return <p className="text-xs text-neutral-400">No rules available.</p>
  }

  return (
    <ul className="space-y-2.5">
      {rules.map((rule, i) => (
        <li key={i} className="flex items-start gap-2.5 text-xs leading-snug text-neutral-600">
          <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-700">
            <Check size={11} strokeWidth={3} />
          </span>
          <span>{rule}</span>
        </li>
      ))}
    </ul>
  )
}
