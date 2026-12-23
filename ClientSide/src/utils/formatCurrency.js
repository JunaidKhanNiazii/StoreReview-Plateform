export function formatCurrency(amount, { currency = 'Rs.' } = {}) {
  const n = Number(amount)
  if (Number.isNaN(n)) return `${currency} 0`
  return `${currency} ${n.toLocaleString('en-US')}`
}

export default formatCurrency
