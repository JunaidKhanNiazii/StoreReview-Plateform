import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

function TileCard({ to, icon: Icon, title, subtitle, span }) {
  return (
    <Link
      to={to}
      className={`group flex flex-col justify-between rounded-3xl border border-neutral-100 bg-white p-4 shadow-[0_4px_18px_rgba(0,87,255,0.06)] transition hover:shadow-[0_8px_24px_rgba(0,87,255,0.12)] ${span || ''}`}
    >
      <div className="flex items-start justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-50 text-primary-700">
          <Icon size={20} />
        </span>
        <span className="grid h-7 w-7 place-items-center rounded-full bg-neutral-100 text-neutral-400 transition group-hover:bg-primary-50 group-hover:text-primary-700">
          <ChevronRight size={16} />
        </span>
      </div>
      <div className="mt-3">
        <p className="font-heading text-sm font-bold text-neutral-800">{title}</p>
        <p className="mt-0.5 text-[11px] leading-snug text-neutral-500">{subtitle}</p>
      </div>
    </Link>
  )
}

import { Store, Wallet, User, Users, LifeBuoy } from 'lucide-react'

function ReviewTile() {
  return (
    <Link
      to="/tasks"
      className="group relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-neutral-100 bg-white p-5 row-span-2 min-h-[150px] shadow-[0_4px_18px_rgba(0,87,255,0.06)] transition hover:shadow-[0_8px_24px_rgba(0,87,255,0.12)]"
    >
      <span className="grid h-20 w-20 place-items-center rounded-full bg-primary-50 text-primary-700">
        <Store size={36} strokeWidth={2.2} />
      </span>
      <div className="mt-4 text-center">
        <p className="font-heading text-base font-bold leading-tight">
          <span className="block text-neutral-800">Review</span>
          <span className="block text-primary-700">Online Stores</span>
        </p>
        <span className="mx-auto mt-1.5 block h-1 w-10 rounded-full bg-primary-600" />
      </div>
      <span className="absolute right-4 top-4 grid h-7 w-7 place-items-center rounded-full bg-neutral-100 text-neutral-400 transition group-hover:bg-primary-50 group-hover:text-primary-700">
        <ChevronRight size={16} />
      </span>
    </Link>
  )
}


export default function QuickGrid() {
  return (
    <div className="grid grid-cols-3 grid-rows-2 gap-3">
      <TileCard
        to="/wallet"
        icon={Wallet}
        title="Wallet"
        subtitle="View balance & withdrawals"
      />
      <ReviewTile />
      <TileCard
        to="/profile"
        icon={User}
        title="Profile"
        subtitle="Manage your account"
      />
      <TileCard
        to="/team"
        icon={Users}
        title="Team"
        subtitle="Your referrals and team details"
      />
      <TileCard
        to="/support"
        icon={LifeBuoy}
        title="Customer Support"
        subtitle="Get help & support"
      />
    </div>
  )
}
