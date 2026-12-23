import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight } from 'lucide-react'
import supportApi from '../../api/support.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import SupportBanner from '../../components/support/SupportBanner.jsx'
import SupportOptionCard from '../../components/support/SupportOptionCard.jsx'
import SupportTicketModal from '../../components/support/SupportTicketModal.jsx'

export default function Support() {
  const [ticketOpen, setTicketOpen] = useState(false)
  const settingsQ = useQuery({ queryKey: ['support-settings'], queryFn: supportApi.getSettings })
  const ticketsQ = useQuery({ queryKey: ['support-tickets'], queryFn: supportApi.listTickets })
  const settings = settingsQ.data
  const tickets = ticketsQ.data || []
  const openTickets = tickets.filter((ticket) => ticket.status === 'open' || ticket.status === 'in_progress').length

  return <div className="mx-auto max-w-[900px] space-y-4"><SupportBanner /><QueryState isLoading={settingsQ.isLoading || ticketsQ.isLoading} isError={settingsQ.isError || ticketsQ.isError} error={settingsQ.error || ticketsQ.error} isEmpty={false} skeletonCount={4}><div className="space-y-3">{settings?.whatsappUrl && <SupportOptionCard type="whatsapp" title="WhatsApp Official Channel" description="Join our official WhatsApp channel for important updates, announcements and information." actionLabel="Join Channel" url={settings.whatsappUrl} />}<SupportOptionCard type="ticket" title="Submit Ticket" description="Facing an issue? Submit a support ticket and our team will assist you." actionLabel="Submit Ticket" onClick={() => setTicketOpen(true)} />{settings?.botimUrl && <SupportOptionCard type="botim" title="Connect through Botim" description="You can also reach us on Botim for quick support and assistance." actionLabel="Open Botim" url={settings.botimUrl} />}</div><Link to="/support/tickets" className="flex items-center justify-between rounded-2xl border border-neutral-100 bg-white px-4 py-4 shadow-[0_4px_18px_rgba(0,87,255,0.05)]"><span className="flex items-center gap-2 text-sm font-bold text-primary-900">My Tickets<span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs text-primary-700">{openTickets}</span></span><ChevronRight size={18} className="text-primary-600" /></Link><div className="rounded-2xl bg-primary-50 px-4 py-3 text-center text-xs text-primary-800"><p>{settings?.supportHours}</p><p className="mt-1">{settings?.responseTime}</p></div></QueryState><SupportTicketModal open={ticketOpen} onClose={() => setTicketOpen(false)} maxOpenTickets={settings?.maxOpenTickets || 0} openTickets={openTickets} /></div>
}
