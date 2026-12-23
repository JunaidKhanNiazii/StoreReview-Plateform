const ago = (count, word) => `${count} ${word}${count === 1 ? '' : 's'} ago`

export function formatRelativeTime(input) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(input).getTime()) / 1000))
  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return ago(Math.floor(seconds / 60), 'minute')
  if (seconds < 86400) return ago(Math.floor(seconds / 3600), 'hour')
  if (seconds < 172800) return 'Yesterday'
  return ago(Math.floor(seconds / 86400), 'day')
}

export default formatRelativeTime
