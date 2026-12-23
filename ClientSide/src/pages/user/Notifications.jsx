import { useMemo, useState } from 'react'
import { Check, Filter } from 'lucide-react'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import notificationApi from '../../api/notification.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import Button from '../../components/ui/Button.jsx'
import NotificationList from '../../components/notifications/NotificationList.jsx'

const filters = [
  ['all', 'All'],
  ['unread', 'Unread'],
  ['payments', 'Payments'],
  ['bonuses', 'Bonuses'],
  ['referrals', 'Referrals'],
  ['support', 'Support'],
]

const destinationFor = (notification) => {
  if (notification.type.startsWith('payment_')) return '/transactions'
  if (notification.type.startsWith('withdrawal_')) return '/wallet'
  if (notification.type.startsWith('package_')) return '/packages'
  if (notification.type.startsWith('bonus_')) return '/bonuses'
  if (notification.type.startsWith('referral_')) return '/team'
  return notification.type === 'ticket_reply' ? `/support/tickets/${notification.ticketId}` : '/notifications'
}

export default function Notifications() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState('all')
  const notificationsQ = useInfiniteQuery({ queryKey: ['notifications', filter], queryFn: ({ pageParam = 1 }) => notificationApi.getNotifications({ filter, page: pageParam }), initialPageParam: 1, getNextPageParam: (lastPage, pages) => lastPage.hasMore ? pages.length + 1 : undefined })
  const notifications = useMemo(() => notificationsQ.data?.pages.flatMap((page) => page.notifications) || [], [notificationsQ.data])
  const unreadCount = notifications.filter((notification) => !notification.read).length
  const markReadMut = useMutation({ mutationFn: notificationApi.markRead, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['notifications'] }); queryClient.invalidateQueries({ queryKey: ['notifications-unread'] }) } })
  const markAllMut = useMutation({ mutationFn: notificationApi.markAllRead, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['notifications'] }); queryClient.invalidateQueries({ queryKey: ['notifications-unread'] }); toast.success('All notifications marked as read') } })
  const removeMut = useMutation({ mutationFn: notificationApi.remove, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['notifications'] }); queryClient.invalidateQueries({ queryKey: ['notifications-unread'] }) } })

  const openNotification = (notification) => { if (!notification.read) markReadMut.mutate(notification.id); navigate(destinationFor(notification)) }

  return <div className="mx-auto max-w-[900px] space-y-4"><section className="relative overflow-hidden rounded-3xl bg-primary-gradient p-5 text-white shadow-[0_8px_24px_rgba(25,104,220,0.2)] sm:p-6"><div className="relative z-10 max-w-[70%]"><h1 className="font-heading text-2xl font-bold">Notifications</h1><p className="mt-1 text-sm leading-5 text-white/85">Stay updated with your payments, bonuses and support replies.</p></div><svg aria-hidden="true" viewBox="0 0 150 130" className="absolute -right-2 bottom-0 h-32 w-40 text-white/80"><circle cx="76" cy="63" r="39" fill="currentColor" opacity=".22" /><path d="M51 76h50c-7-7-9-15-9-27 0-11-7-20-16-22v-3a5 5 0 0 0-10 0v3c-9 2-16 11-16 22 0 12-2 20-9 27Z" fill="currentColor" opacity=".9" /><path d="M69 85c2 7 12 7 14 0" fill="none" stroke="#1668dc" strokeWidth="5" strokeLinecap="round" /><circle cx="112" cy="26" r="9" fill="#ef4444" /></svg></section><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex gap-2 overflow-x-auto pb-1">{filters.map(([value, label]) => <button type="button" key={value} onClick={() => setFilter(value)} className={`shrink-0 rounded-full px-3 py-2 text-xs font-bold transition ${filter === value ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700 hover:bg-primary-100'}`}><Filter size={13} className="mr-1 inline" />{label}</button>)}</div><button type="button" disabled={!unreadCount || markAllMut.isPending} onClick={() => markAllMut.mutate()} className="flex shrink-0 items-center gap-1 self-start text-xs font-bold text-primary-700 disabled:cursor-not-allowed disabled:text-neutral-400 sm:self-auto"><Check size={15} />Mark all as read</button></div><QueryState isLoading={notificationsQ.isLoading} isError={notificationsQ.isError} error={notificationsQ.error} isEmpty={!notifications.length} emptyTitle="You're all caught up" skeletonCount={5}>{<><NotificationList notifications={notifications} onOpen={openNotification} onRemove={(id) => removeMut.mutate(id)} />{notificationsQ.hasNextPage && <Button type="button" variant="outline" loading={notificationsQ.isFetchingNextPage} onClick={() => notificationsQ.fetchNextPage()} className="mx-auto block">Load more</Button>}</>}</QueryState></div>
}
