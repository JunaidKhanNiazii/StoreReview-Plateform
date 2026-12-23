import NotificationItem from './NotificationItem.jsx'

const groupFor = (createdAt) => {
  const day = new Date(createdAt)
  const today = new Date()
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const value = day.getTime()
  if (value >= start) return 'Today'
  if (value >= start - 86400000) return 'Yesterday'
  return 'Earlier'
}

export default function NotificationList({ notifications, onOpen, onRemove }) {
  const groups = ['Today', 'Yesterday', 'Earlier']
  return <div className="space-y-5">{groups.map((group) => { const items = notifications.filter((notification) => groupFor(notification.createdAt) === group); if (!items.length) return null; return <section key={group}><h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-neutral-400">{group}</h2><div className="space-y-2">{items.map((notification) => <NotificationItem key={notification.id} notification={notification} onOpen={onOpen} onRemove={onRemove} />)}</div></section> })}</div>
}
