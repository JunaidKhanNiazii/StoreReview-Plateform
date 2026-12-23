import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import Button from '../components/ui/Button.jsx'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4 text-center">
      <h1 className="text-5xl font-bold text-neutral-800">404</h1>
      <p className="mt-3 text-neutral-500">The page you are looking for does not exist.</p>
      <Link to="/dashboard" className="mt-6">
        <Button>
          <span className="inline-flex items-center gap-2">
            <Home size={16} /> Back to dashboard
          </span>
        </Button>
      </Link>
    </div>
  )
}
