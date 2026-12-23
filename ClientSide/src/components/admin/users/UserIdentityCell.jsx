/* eslint-disable react/prop-types */

export default function UserIdentityCell({ user }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-50 text-xs font-bold text-primary-700">
        {user.name.slice(0, 2).toUpperCase()}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-neutral-800">{user.name}</p>
        <p className="truncate text-xs text-neutral-500">{user.email}</p>
      </div>
    </div>
  )
}
