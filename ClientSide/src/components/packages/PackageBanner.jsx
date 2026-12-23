function PackageIllustration() {
  return (
    <svg viewBox="0 0 180 150" className="absolute -bottom-2 right-2 h-32 w-40 sm:right-8 sm:h-36 sm:w-44" aria-hidden="true">
      <path d="M42 51h96l-8 70a10 10 0 0 1-10 9H60a10 10 0 0 1-10-9l-8-70Z" fill="#087df2" />
      <path d="M42 51h96l-8 70a10 10 0 0 1-10 9H60a10 10 0 0 1-10-9l-8-70Z" stroke="white" strokeOpacity=".45" strokeWidth="3" />
      <path d="M55 53V42a35 35 0 0 1 70 0v11" stroke="white" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="m90 72 7 14 15 2-11 10 3 15-14-7-14 7 3-15-11-10 15-2 7-14Z" fill="#f59e0b" />
      <path d="m143 22 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2 5-10Z" fill="white" fillOpacity=".9" />
    </svg>
  )
}

export default function PackageBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-primary-gradient px-5 py-6 text-white shadow-[0_10px_30px_rgba(0,87,255,0.22)] sm:px-8 sm:py-7">
      <div className="relative z-10 max-w-[510px]">
        <h1 className="font-heading text-2xl font-bold leading-tight sm:text-3xl">Package Upgrade</h1>
        <p className="mt-2 max-w-[420px] text-sm leading-relaxed text-white/90 sm:text-base">Upgrade your package to unlock more features and higher benefits.</p>
      </div>
      <PackageIllustration />
    </section>
  )
}
