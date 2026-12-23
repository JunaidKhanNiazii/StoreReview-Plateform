import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Send, X } from 'lucide-react'
import toast from 'react-hot-toast'
import supportApi from '../../api/support.api.js'
import EmptyState from '../../components/common/EmptyState.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import ImageUpload from '../../components/common/ImageUpload.jsx'
import Button from '../../components/ui/Button.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import { formatDate } from '../../utils/formatDate.js'
import '../../components/support/support.css'

export default function SupportTicketDetail() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const [reply, setReply] = useState('')
  const [screenshot, setScreenshot] = useState(null)
  const [zoomImage, setZoomImage] = useState(null)
  const [confirmClose, setConfirmClose] = useState(false)
  const ticketQuery = useQuery({ queryKey: ['support-ticket', id], queryFn: () => supportApi.getTicket(id) })
  const replyMutation = useMutation({
    mutationFn: (payload) => supportApi.reply(payload),
    onSuccess: (ticket) => {
      queryClient.setQueryData(['support-ticket', id], ticket)
      queryClient.invalidateQueries({ queryKey: ['support-tickets'] })
      setReply('')
      setScreenshot(null)
      toast.success('Reply sent')
    },
    onError: () => toast.error('Unable to send reply.'),
  })
  const closeMutation = useMutation({
    mutationFn: () => supportApi.close(id),
    onSuccess: (ticket) => {
      queryClient.setQueryData(['support-ticket', id], ticket)
      queryClient.invalidateQueries({ queryKey: ['support-tickets'] })
      setConfirmClose(false)
      toast.success('Ticket closed')
    },
    onError: () => toast.error('Unable to close ticket.'),
  })

  if (ticketQuery.isLoading) {
    return <div className="mx-auto max-w-[760px] space-y-3"><Skeleton className="h-5 w-24" /><Skeleton className="h-[520px] w-full rounded-3xl" /></div>
  }

  if (ticketQuery.isError) {
    return <div className="mx-auto max-w-[760px]"><Link to="/support/tickets" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-neutral-500 hover:text-primary-700"><ArrowLeft size={16} />My Tickets</Link><div className="rounded-2xl border border-error-200 bg-error-50 p-4 text-sm text-error-700">{ticketQuery.error?.message || 'Unable to load this ticket.'}</div></div>
  }

  const ticket = ticketQuery.data
  if (!ticket) {
    return <div className="mx-auto max-w-[760px]"><EmptyState title="Ticket not found" description="This ticket may have been removed or the link is no longer valid." action={<Link to="/support/tickets" className="inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-4 py-2 text-sm font-bold text-white">Back to My Tickets</Link>} /></div>
  }

  const messages = ticket?.messages ?? []
  const submitReply = (event) => {
    event.preventDefault()
    if (reply.trim().length < 2) {
      toast.error('Write a reply first.')
      return
    }
    replyMutation.mutate({ id, message: reply.trim(), screenshot })
  }

  return <div className="mx-auto max-w-[760px]"><Link to="/support/tickets" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-neutral-500 hover:text-primary-700"><ArrowLeft size={16} />My Tickets</Link><div className="rounded-3xl border border-neutral-100 bg-white p-5 shadow-[0_4px_18px_rgba(0,87,255,0.06)]"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold text-primary-700">{ticket?.ticketNo || ticket?.id}</p><h1 className="mt-1 font-heading text-xl font-bold text-neutral-800">{ticket?.subject || 'Support ticket'}</h1><p className="mt-1 text-xs text-neutral-500">{ticket?.category || 'Other'} · {formatDate(ticket?.createdAt)}</p></div><StatusBadge status={ticket?.status || 'open'} /></div><div className="mt-6 space-y-3">{messages.map((message) => <div key={message?.id || message?.createdAt} className={`flex ${message?.sender === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[88%] rounded-2xl px-4 py-3 ${message?.sender === 'user' ? 'rounded-br-md bg-primary-600 text-white' : 'rounded-bl-md bg-neutral-100 text-neutral-700'}`}><p className="whitespace-pre-wrap text-sm leading-relaxed">{message?.text || ''}</p>{message?.image && <button type="button" onClick={() => setZoomImage(message.image)} className="mt-2 block overflow-hidden rounded-xl"><img src={message.image} alt="Ticket attachment" className="max-h-48 w-full object-cover" /></button>}<p className={`mt-2 text-[10px] ${message?.sender === 'user' ? 'text-white/70' : 'text-neutral-400'}`}>{formatDate(message?.createdAt, { hour: 'numeric', minute: '2-digit' })}</p></div></div>)}</div>{ticket?.status === 'closed' ? <div className="mt-6 rounded-2xl bg-neutral-100 p-4 text-center text-sm font-medium text-neutral-600">This ticket is closed and can no longer receive replies.</div> : <form onSubmit={submitReply} className="mt-6 border-t border-neutral-100 pt-5"><textarea value={reply} onChange={(event) => setReply(event.target.value)} className="support-field min-h-24 resize-y" placeholder="Write your reply..." /><div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex-1"><ImageUpload label="" accept="image/png,image/jpeg,image/webp" onChange={(value) => { if (value.file.size <= 5 * 1024 * 1024) setScreenshot(value); else toast.error('Image must be 5MB or smaller.') }} />{screenshot && <span className="text-xs text-success-700">Screenshot attached</span>}</div><Button type="submit" loading={replyMutation.isPending} rightIcon={Send}>Send Reply</Button></div></form>}<div className="mt-5 flex justify-end">{ticket?.status !== 'closed' && <button type="button" onClick={() => setConfirmClose(true)} className="text-xs font-semibold text-error-600">Close ticket</button>}</div></div><ConfirmDialog open={confirmClose} onClose={() => setConfirmClose(false)} onConfirm={() => closeMutation.mutate()} loading={closeMutation.isPending} title="Close ticket" message="Are you sure you want to close this ticket? You will not be able to reply afterward." />{zoomImage && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setZoomImage(null)}><button type="button" aria-label="Close image" onClick={() => setZoomImage(null)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white text-neutral-700"><X size={20} /></button><img src={zoomImage} alt="Ticket attachment enlarged" className="max-h-[90vh] max-w-full rounded-xl object-contain" /></div>}</div>
}
