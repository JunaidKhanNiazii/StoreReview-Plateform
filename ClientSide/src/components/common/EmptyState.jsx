import { Inbox } from 'lucide-react'

export default function EmptyState({ title = 'Nothing here yet', description = '', action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center">
      <Inbox size={32} className="text-neutral-400" />
      <h3 className="mt-3 text-sm font-semibold text-neutral-700">{title}</h3>
      {description && <p className="mt-1 text-xs text-neutral-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
