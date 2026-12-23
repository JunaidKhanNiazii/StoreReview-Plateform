/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, LifeBuoy, Users, ReceiptText } from 'lucide-react'
import usersApi from '../../../api/admin/users.api.js'
import ticketsApi from '../../../api/admin/tickets.api.js'
import transactionsApi from '../../../api/admin/transactions.api.js'
import { formatCurrency } from '../../../utils/formatCurrency.js'

const LIMIT = 5
const PAGE = { page: 1, pageSize: LIMIT }

export default function AdminSearch() {
  const navigate = useNavigate()
  const [input, setInput] = useState('')
  const [term, setTerm] = useState('')
  const [open, setOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => setTerm(input.trim()), 300)
    return () => clearTimeout(timer)
  }, [input])

  const enabled = term.length > 0

  const usersQuery = useQuery({
    queryKey: ['admin', 'search', 'users', term],
    queryFn: () => usersApi.list({ search: term }, PAGE),
    enabled,
  })
  const ticketsQuery = useQuery({
    queryKey: ['admin', 'search', 'tickets', term],
    queryFn: () => ticketsApi.list({ search: term }, PAGE),
    enabled,
  })
  const txQuery = useQuery({
    queryKey: ['admin', 'search', 'transactions', term],
    queryFn: () => transactionsApi.listTransactions({ search: term }, PAGE),
    enabled,
  })

  const users = usersQuery.data?.rows?.slice(0, LIMIT) || []
  const tickets = ticketsQuery.data?.rows?.slice(0, LIMIT) || []
  const transactions = txQuery.data?.rows?.slice(0, LIMIT) || []
  const loading = enabled && (usersQuery.isFetching || ticketsQuery.isFetching || txQuery.isFetching)
  const hasResults = users.length + tickets.length + transactions.length > 0
  const showDropdown = open && enabled
  const panelActive = open || mobileOpen

  useEffect(() => {
    if (!panelActive) return undefined
    const onPointerDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false)
        setMobileOpen(false)
      }
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [panelActive])

  const go = (to) => {
    setOpen(false)
    setMobileOpen(false)
    setInput('')
    setTerm('')
    navigate(to)
  }

  const onSubmit = (event) => {
    event.preventDefault()
    if (!term) return
    if (!hasResults && !loading) {
      setOpen(true)
      return
    }
    if (users[0]) go(`/admin/users/${users[0].id}`)
    else if (tickets[0]) go(`/admin/tickets/${tickets[0].id}`)
    else if (transactions[0]) go('/admin/transactions')
  }

  const groupHeading = 'px-4 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wide text-neutral-400'
  const rowClass = 'flex w-full items-center gap-3 px-4 py-2 text-left transition hover:bg-neutral-50'

  const dropdown = showDropdown && (
    <div
      role="listbox"
      className="absolute right-0 z-50 mt-2 max-h-[70vh] w-[360px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-2xl border border-neutral-100 bg-white py-2 shadow-xl"
    >
      {loading && !hasResults && <p className="px-4 py-3 text-sm text-neutral-500">Searching...</p>}
      {!loading && !hasResults && <p className="px-4 py-3 text-sm text-neutral-500">No results</p>}

      {users.length > 0 && (
        <div>
          <p className={groupHeading}>Users</p>
          {users.map((u) => (
            <button key={u.id} type="button" onClick={() => go(`/admin/users/${u.id}`)} className={rowClass}>
              <Users size={16} className="shrink-0 text-neutral-400" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-neutral-800">{u.name}</span>
                <span className="block truncate text-xs text-neutral-500">{u.email}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {tickets.length > 0 && (
        <div>
          <p className={groupHeading}>Support Tickets</p>
          {tickets.map((t) => (
            <button key={t.id} type="button" onClick={() => go(`/admin/tickets/${t.id}`)} className={rowClass}>
              <LifeBuoy size={16} className="shrink-0 text-neutral-400" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-neutral-800">{t.ticketNo}</span>
                <span className="block truncate text-xs text-neutral-500">{t.subject}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {transactions.length > 0 && (
        <div>
          <p className={groupHeading}>Transactions</p>
          {transactions.map((tx) => (
            <button key={tx.id} type="button" onClick={() => go('/admin/transactions')} className={rowClass}>
              <ReceiptText size={16} className="shrink-0 text-neutral-400" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-neutral-800">{tx.id}</span>
                <span className="block truncate text-xs text-neutral-500">{tx.userName} · {formatCurrency(tx.amount)}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )

  const searchInput = (
    <form onSubmit={onSubmit} role="search" className="relative w-full">
      <label className="relative block">
        <span className="sr-only">Global search</span>
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          value={input}
          onChange={(e) => { setInput(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder="Search users, tickets, transactions..."
          className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-sm text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-100"
        />
      </label>
    </form>
  )

  return (
    <div ref={wrapRef} className="relative ml-auto md:max-w-sm md:flex-1">
      <button
        type="button"
        aria-label="Open search"
        onClick={() => setMobileOpen((value) => !value)}
        className="grid h-10 w-10 place-items-center rounded-xl bg-primary-50 text-primary-700 transition hover:bg-primary-100 md:hidden"
      >
        <Search size={18} />
      </button>
      <div
        className={
          mobileOpen
            ? 'absolute right-0 top-0 z-50 w-[min(320px,calc(100vw-24px))] md:static md:w-auto'
            : 'hidden md:block'
        }
      >
        {searchInput}
        {dropdown}
      </div>
    </div>
  )
}
