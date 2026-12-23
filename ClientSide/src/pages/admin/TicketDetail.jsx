import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import EmptyState from '../../components/common/EmptyState.jsx'
import Button from '../../components/ui/Button.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import TicketDetailLayout from '../../components/admin/tickets/TicketDetailLayout.jsx'
import ticketsApi from '../../api/admin/tickets.api.js'
import supportApi from '../../api/support.api.js'

export default function TicketDetail() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const [statusOpen, setStatusOpen] = useState(false)

  const ticketQuery = useQuery({
    queryKey: ['admin', 'ticket', id],
    queryFn: () => ticketsApi.get(id),
  })

  const cannedQuery = useQuery({
    queryKey: ['admin', 'tickets', 'canned'],
    queryFn: ticketsApi.cannedReplies,
  })

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'ticket', id] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'tickets', 'list'] })
    queryClient.invalidateQueries({ queryKey: ['support-ticket', id] })
    queryClient.invalidateQueries({ queryKey: ['support-tickets'] })
  }

  const statusMutation = useMutation({
    mutationFn: ({ status }) => ticketsApi.setStatus(id, status),
    onSuccess: () => { invalidateAll(); toast.success('Status updated') },
    onError: (error) => toast.error(error.message || 'Could not update status'),
  })

  const assignMutation = useMutation({
    mutationFn: () => ticketsApi.assignToMe(id),
    onSuccess: () => { invalidateAll(); toast.success('Ticket assigned to you') },
    onError: (error) => toast.error(error.message || 'Could not assign ticket'),
  })

  const replyMutation = useMutation({
    mutationFn: (payload) => ticketsApi.reply(id, payload),
    onSuccess: () => { invalidateAll(); toast.success('Reply sent') },
    onError: (error) => toast.error(error.message || 'Could not send reply'),
  })

  const noteMutation = useMutation({
    mutationFn: (note) => ticketsApi.addInternalNote(id, note),
    onSuccess: () => { invalidateAll(); toast.success('Note added') },
    onError: (error) => toast.error(error.message || 'Could not add note'),
  })

  const cannedSaveMutation = useMutation({
    mutationFn: (payload) => ticketsApi.saveCannedReply(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'tickets', 'canned'] }); toast.success('Saved reply saved') },
    onError: (error) => toast.error(error.message || 'Could not save reply'),
  })

  const cannedDeleteMutation = useMutation({
    mutationFn: (cannedId) => ticketsApi.deleteCannedReply(cannedId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin', 'tickets', 'canned'] }); toast.success('Saved reply deleted') },
    onError: (error) => toast.error(error.message || 'Could not delete reply'),
  })

  if (ticketQuery.isPending) {
    return (
      <div className="space-y-4">
        <Link to="/admin/tickets" className="inline-flex items-center gap-1 text-sm font-semibold text-neutral-500 hover:text-primary-700">
          <ArrowLeft size={16} /> Tickets
        </Link>
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    )
  }

  if (ticketQuery.isError) {
    return (
      <div className="space-y-4">
        <Link to="/admin/tickets" className="inline-flex items-center gap-1 text-sm font-semibold text-neutral-500 hover:text-primary-700">
          <ArrowLeft size={16} /> Tickets
        </Link>
        <div className="rounded-2xl border border-error-200 bg-error-50 p-4 text-sm text-error-700">
          {ticketQuery.error?.message || 'Unable to load this ticket.'}
          <div className="mt-3">
            <Button variant="outline" size="sm" onClick={() => ticketQuery.refetch()}>Try again</Button>
          </div>
        </div>
      </div>
    )
  }

  const ticket = ticketQuery.data
  if (!ticket) {
    return (
      <div className="space-y-4">
        <Link to="/admin/tickets" className="inline-flex items-center gap-1 text-sm font-semibold text-neutral-500 hover:text-primary-700">
          <ArrowLeft size={16} /> Tickets
        </Link>
        <EmptyState title="Ticket not found" description="This ticket may have been removed or the link is no longer valid." action={<Link to="/admin/tickets"><Button>Back to tickets</Button></Link>} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Link to="/admin/tickets" className="inline-flex items-center gap-1 text-sm font-semibold text-neutral-500 hover:text-primary-700">
        <ArrowLeft size={16} /> Tickets
      </Link>

      <TicketDetailLayout
        ticket={ticket}
        loading={statusMutation.isPending}
        onStatusChange={(status) => statusMutation.mutate({ status })}
        onAssignToMe={() => assignMutation.mutate()}
        onReply={(payload) => replyMutation.mutate(payload)}
        replyLoading={replyMutation.isPending}
        onAddNote={(note) => noteMutation.mutate(note)}
        noteLoading={noteMutation.isPending}
        cannedReplies={cannedQuery.data ?? []}
        onCannedSave={(payload) => cannedSaveMutation.mutate(payload)}
        onCannedDelete={(cannedId) => cannedDeleteMutation.mutate(cannedId)}
        cannedLoading={cannedSaveMutation.isPending || cannedDeleteMutation.isPending}
      />
    </div>
  )
}
