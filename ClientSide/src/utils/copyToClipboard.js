import toast from 'react-hot-toast'

export async function copyToClipboard(value, label) {
  try {
    await navigator.clipboard.writeText(String(value))
    toast.success(`${label} copied`)
  } catch {
    toast.error(`Could not copy ${label.toLowerCase()}`)
  }
}
