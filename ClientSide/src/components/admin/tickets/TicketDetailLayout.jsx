/* eslint-disable react/prop-types */
import { useState } from 'react'
import toast from 'react-hot-toast'
import Button from '../../ui/Button.jsx'
import Skeleton from '../../ui/Skeleton.jsx'
import TicketHeader from './TicketHeader.jsx'
import TicketUserSummary from './TicketUserSummary.jsx'
import TicketConversation from './TicketConversation.jsx'
import TicketReplyBox from './TicketReplyBox.jsx'
import TicketInternalNotes from './TicketInternalNotes.jsx'
import CannedRepliesManager from './CannedRepliesManager.jsx'

export default function TicketDetailLayout({
  ticket,
  loading,
  onStatusChange,
  onAssignToMe,
  onReply,
  replyLoading,
  onAddNote,
  noteLoading,
  cannedReplies,
  onCannedSave,
  onCannedDelete,
  cannedLoading,
}) {
  const [tab, setTab] = useState('conversation')
  const [note, setNote] = useState('')

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4 rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
        {!ticket ? (
          <Skeleton className="h-96 w-full" />
        ) : (
          <>
            <TicketHeader
              ticket={ticket}
              onStatusChange={onStatusChange}
              onAssignToMe={onAssignToMe}
              statusLoading={loading}
            />

            <div className="flex gap-2 border-b border-neutral-100">
              <button
                type="button"
                onClick={() => setTab('conversation')}
                className={`px-3 py-2 text-sm font-semibold ${tab === 'conversation' ? 'border-b-2 border-primary-600 text-primary-700' : 'text-neutral-500'}`}
              >
                Conversation
              </button>
              <button
                type="button"
                onClick={() => setTab('notes')}
                className={`px-3 py-2 text-sm font-semibold ${tab === 'notes' ? 'border-b-2 border-primary-600 text-primary-700' : 'text-neutral-500'}`}
              >
                Internal notes {ticket.internalNotes?.length > 0 && (
                  <span className="ml-1 rounded-full bg-amber-100 px-1.5 text-[10px] text-amber-700">{ticket.internalNotes.length}</span>
                )}
              </button>
            </div>

            {tab === 'conversation' ? (
              <>
                <TicketConversation messages={ticket.messages ?? []} />
                <TicketReplyBox
                  onReply={onReply}
                  loading={replyLoading}
                  disabled={ticket.status === 'closed'}
                  cannedReplies={cannedReplies}
                />
              </>
            ) : (
              <div className="space-y-3">
                <TicketInternalNotes notes={ticket.internalNotes ?? []} />
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  className="min-h-20 w-full resize-y rounded-xl border border-neutral-200 bg-white p-3 text-sm outline-none focus:border-primary-500"
                  placeholder="Add an internal note (visible only to admins)..."
                />
                <Button
                  variant="secondary"
                  size="sm"
                  loading={noteLoading}
                  onClick={() => {
                    if (note.trim().length < 2) {
                      toast.error('Note is too short.')
                      return
                    }
                    onAddNote(note.trim())
                    setNote('')
                  }}
                >
                  Add note
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <aside className="space-y-4">
        {ticket ? <TicketUserSummary user={ticket.user} reference={ticket.reference} /> : <Skeleton className="h-64 w-full" />}
        <div className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
          <CannedRepliesManager
            replies={cannedReplies}
            onSave={onCannedSave}
            onDelete={onCannedDelete}
            loading={cannedLoading}
          />
        </div>
      </aside>
    </div>
  )
}
