import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'

export default function AdminNotFound() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
      <SearchX size={32} className="text-neutral-400" />
      <h1 className="mt-3 font-heading text-xl font-bold text-neutral-800">Page not found</h1>
      <p className="mt-1 text-sm text-neutral-500">This admin page does not exist.</p>
      <Link to="/admin" className="mt-4 text-sm font-semibold text-primary-700 hover:underline">
        Back to dashboard
      </Link>
    </div>
  )
}
