import { Link } from 'react-router-dom'
import { ChevronRight, Wallet } from 'lucide-react'
import { formatCurrency } from '../../utils/formatCurrency.js'

function HeroBag() {
  return (
    <svg
      width="150"
      height="150"
      viewBox="0 0 150 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute bottom-0 right-2 h-28 w-28 lg:right-6 lg:h-36 lg:w-36"
      aria-hidden="true"
    >
      <path
        d="M36 49h78l-5 67a10 10 0 0 1-10 9H51a10 10 0 0 1-10-9l-5-67Z"
        fill="var(--color-primary-50)"
      />
      <path
        d="M36 49h78l-5 67a10 10 0 0 1-10 9H51a10 10 0 0 1-10-9l-5-67Z"
        stroke="var(--color-primary-700)"
        strokeWidth="3"
        opacity=".65"
      />
      <path
        d="M54 49v-6a21 21 0 0 1 42 0v6"
        stroke="var(--color-primary-700)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".7"
      />
      <path
        d="m75 66 5 10 11 1.6-8 7.8 1.9 11-9.9-5.2-9.9 5.2 1.9-11-8-7.8L70 76l5-10Z"
        fill="var(--color-accent-500)"
      />
    </svg>
  )
}

export default function HeroCard({ name, balance }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-primary-gradient p-5 shadow-lg lg:p-7">
      <HeroBag />

      <div className="relative z-10">
        <h1 className="font-heading text-xl font-bold leading-tight text-white lg:text-2xl">
          Hi {name || 'User'} 👋
        </h1>
        <p className="mt-1 text-xs font-medium text-white/80 lg:text-sm">Welcome to StoresReviewer</p>
      </div>

      <Link
        to="/wallet"
        className="relative z-10 mt-5 flex items-center justify-between rounded-2xl bg-white px-4 py-3.5 shadow-sm lg:mt-6 lg:max-w-[520px]"
      >
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-50 text-primary-700">
            <Wallet size={18} />
          </span>
          <div className="leading-tight">
            <p className="text-[11px] font-medium text-neutral-500">Current Balance</p>
            <p className="font-heading text-lg font-bold text-neutral-800">
              {formatCurrency(balance)}
            </p>
          </div>
        </div>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-neutral-100 text-neutral-500">
          <ChevronRight size={18} />
        </span>
      </Link>
    </div>
  )
}
