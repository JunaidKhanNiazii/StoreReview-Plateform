import Skeleton from '../ui/Skeleton.jsx'

export default function StatCard({ label, value, icon: Icon, loading }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-neutral-500">{label}</span>
        {Icon && <Icon size={18} className="text-primary-600" />}
      </div>
      {loading ? (
        <Skeleton className="mt-2 h-6 w-24" />
      ) : (
        <div className="mt-1 text-xl font-semibold text-neutral-800">{value}</div>
      )}
    </div>
  )
}
