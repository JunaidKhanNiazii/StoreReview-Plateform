/* eslint-disable react/prop-types */
import { ShieldCheck } from 'lucide-react'

export default function AuditNote({ text = 'This action will be logged in the audit trail.' }) {
  return (
    <p className="flex items-center gap-1.5 text-xs text-neutral-500">
      <ShieldCheck size={14} className="shrink-0 text-primary-600" />
      {text}
    </p>
  )
}
