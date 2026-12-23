import { Outlet } from 'react-router-dom'
import Logo from '../components/common/Logo.jsx'

export default function AuthLayout() {
  return (
    <div className="relative flex min-h-screen items-start justify-center overflow-y-auto bg-neutral-50 px-4 py-6 sm:items-center sm:py-10">
      <svg className="pointer-events-none fixed left-0 top-0 h-48 w-full text-primary-200 opacity-60" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" d="M0 0h1440v70c-180-40-340-15-490 62C790 210 610 260 400 198 220 145 110 76 0 112V0Z" />
      </svg>
      <svg className="pointer-events-none fixed bottom-0 left-0 h-52 w-full text-primary-400 opacity-60" viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" d="M0 212c170-35 250-8 390 45 184 70 322 22 478-42 190-78 350-80 572 11v74H0v-88Z" />
        <path fill="var(--color-primary-300)" d="M0 252c150-60 290-38 430 12 178 64 326 39 492-35 182-81 340-72 518-4v75H0v-48Z" />
      </svg>
      <div className="relative z-10 w-full max-w-[420px] rounded-3xl border border-white bg-white p-6 shadow-auth sm:p-8">
        <div className="flex justify-center">
          <Logo size={205} />
        </div>
        <Outlet />
      </div>
    </div>
  )
}
