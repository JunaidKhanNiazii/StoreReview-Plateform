/* eslint-disable react/prop-types */
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import BonusRulesList from '../bonus/BonusRulesList.jsx'

export default function TaskRulesCard({ rules = [] }) {
  const [open, setOpen] = useState(false)
  return <section className="rounded-3xl border border-primary-100 bg-white shadow-[0_5px_18px_rgba(25,104,220,0.07)]"><button type="button" onClick={() => setOpen((value) => !value)} className="flex w-full items-center justify-between p-4 text-left font-heading font-bold text-primary-950"><span>Task rules</span><ChevronDown size={20} className={`transition ${open ? 'rotate-180' : ''}`} /></button>{open && <div className="border-t border-neutral-100 p-4"><BonusRulesList rules={rules} /></div>}</section>
}
