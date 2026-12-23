import { AlertCircle } from 'lucide-react'

/*
 * Minimal page shell used by placeholder pages during the foundation phase.
 * Shows the page title and a short note describing what the page will contain.
 * Will be replaced with the real UI once the design screenshots are provided.
 */
export default function PageShell({ title, children, error }) {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold text-neutral-800">{title}</h1>
      {error ? (
        <div className="mt-4 flex items-center gap-2 rounded-md border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
          <AlertCircle size={18} />
          {error}
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-500">
          {children}
        </div>
      )}
    </div>
  )
}
