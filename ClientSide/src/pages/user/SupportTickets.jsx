import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import supportApi from '../../api/support.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import SupportTicketList from '../../components/support/SupportTicketList.jsx'
import '../../components/support/support.css'

export default function SupportTickets() {
  const [filter, setFilter] = useState('all')
  const query = useQuery({ queryKey: ['support-tickets'], queryFn: supportApi.listTickets })
  return <div className="mx-auto max-w-[900px]"><Link to="/support" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-neutral-500 hover:text-primary-700"><ArrowLeft size={16} />Customer Support</Link><div><h1 className="font-heading text-2xl font-bold text-neutral-800">My Tickets</h1><p className="mt-1 text-sm text-neutral-500">Track your support requests and replies.</p></div><div className="mt-5"><QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} isEmpty={!query.data?.length} emptyTitle="No tickets yet" emptyDescription="Submit a ticket when you need help from our team."><SupportTicketList tickets={query.data} filter={filter} onFilterChange={setFilter} /></QueryState></div></div>
}
