import { useState } from 'react'
import { ChevronDown, ScrollText } from 'lucide-react'
import BonusRulesList from '../bonus/BonusRulesList.jsx'

export default function RulesCard({ rules = [] }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="rounded-3xl border border-neutral-100 bg-white shadow-[0_4px_18px_rgba(0,87,255,0.06)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between p-5 text-left"
      >
        <span className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-50 text-primary-700">
            <ScrollText size={16} />
          </span>
          <span className="font-heading text-base font-bold text-neutral-800">
            Payment rules &amp; bonus conditions
          </span>
        </span>
        <ChevronDown
          size={18}
          className={`text-neutral-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="border-t border-neutral-100 px-5 py-4">
          <BonusRulesList rules={rules} />
        </div>
      )}
    </div>
  )
}
