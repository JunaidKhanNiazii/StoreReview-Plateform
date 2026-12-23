/* eslint-disable react/prop-types */
import { formatDate } from '../../../utils/formatDate.js'

export default function TicketInternalNotes({ notes = [] }) {
  if (notes.length === 0) {
    return <p className="text-sm text-neutral-400">No internal notes yet. Admins can add notes only they can see.</p>
  }
  return (
    <div className="space-y-2">
      {notes.map((note) => (
        <div key={note.id} className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800">{note.author}</span>
            <span className="text-[10px] text-amber-600">{formatDate(note.createdAt, { hour: 'numeric', minute: '2-digit' })}</span>
          </div>
          <p className="mt-1 whitespace-pre-wrap text-sm text-amber-900">{note.text}</p>
        </div>
      ))}
    </div>
  )
}
