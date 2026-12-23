/* eslint-disable react/prop-types */
import { Inbox } from 'lucide-react'

export default function AdminPlaceholder({ title, description }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold leading-tight text-neutral-800">{title}</h1>
      </div>
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
        <Inbox size={32} className="text-neutral-400" />
        <p className="mt-3 text-sm font-semibold text-neutral-700">Coming in the next step</p>
        <p className="mt-1 max-w-md text-sm text-neutral-500">{description}</p>
      </div>
    </div>
  )
}
