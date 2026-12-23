export function formatDate(input, opts = {}) {
  if (!input) return ''
  const date = typeof input === 'string' || typeof input === 'number' ? new Date(input) : input
  if (Number.isNaN(date.getTime())) return String(input)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', ...opts })
}

export default formatDate
