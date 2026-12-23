export function maskEmail(email = '') {
  const [local = '', domain = ''] = email.split('@')
  return `${local.slice(0, 2)}****@${domain}`
}

export function maskPhone(phone = '') {
  const digits = phone.replace(/\D/g, '')
  if (digits.length <= 8) return `${digits.slice(0, 4)}***`
  return `${digits.slice(0, 4)}***${digits.slice(-4)}`
}
