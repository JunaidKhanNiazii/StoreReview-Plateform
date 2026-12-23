import { useEffect, useMemo, useState } from 'react'
import { Search, ShoppingBag, Star } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import taskApi from '../../api/task.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import Button from '../../components/ui/Button.jsx'
import PlatformGrid from '../../components/tasks/PlatformGrid.jsx'

function TaskBanner() {
  return <section className="relative min-h-[176px] overflow-hidden rounded-3xl bg-primary-gradient px-5 py-7 text-white shadow-md sm:px-8"><div className="relative z-10 max-w-[62%]"><h1 className="font-heading text-2xl font-bold leading-tight sm:text-3xl">Review Online Stores</h1><p className="mt-2 text-sm leading-6 text-white/90 sm:text-base">Choose a platform and share your shopping experience.</p></div><div className="absolute -bottom-16 -right-4 text-white/20 sm:right-10"><ShoppingBag size={170} strokeWidth={1.1} /></div><div className="absolute bottom-5 right-9 grid h-16 w-24 rotate-[-5deg] place-items-center rounded-xl border-2 border-white/70 bg-white text-warning-500 shadow-lg sm:right-24"><Star size={19} fill="currentColor" /><div className="absolute bottom-2 left-3 right-3 h-1 rounded-full bg-primary-200" /><Star size={12} className="absolute right-3 top-3" fill="currentColor" /></div><Star size={22} className="absolute right-8 top-7 text-white/40" fill="currentColor" /></section>
}

function packageIsActive(currentPackage) {
  return Boolean(currentPackage?.status === 'active' && new Date(currentPackage.expiryDate).getTime() > Date.now())
}

export default function Tasks() {
  const query = useQuery({ queryKey: ['task-platforms'], queryFn: taskApi.getPlatforms })
  const [rawSearch, setRawSearch] = useState('')
  const [search, setSearch] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setSearch(rawSearch.trim().toLowerCase()), 300)
    return () => clearTimeout(timer)
  }, [rawSearch])

  const platforms = useMemo(() => query.data?.platforms ?? [], [query.data?.platforms])
  const filteredPlatforms = useMemo(() => platforms.filter((platform) => platform.name.toLowerCase().includes(search)), [platforms, search])
  const activePackage = packageIsActive(query.data?.currentPackage)

  return <div className="mx-auto max-w-[900px] space-y-4"><TaskBanner /><QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} isEmpty={!query.data} skeletonCount={4}><>{activePackage && <div className="inline-flex rounded-full bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-700">Tasks left today: {query.data.tasksToday.left} of {query.data.tasksToday.limit}</div>}{!activePackage && <div className="flex flex-col gap-3 rounded-2xl border border-warning-200 bg-warning-50 p-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-bold text-primary-950">Buy a package to start reviewing.</h2><p className="mt-1 text-xs text-neutral-600">Choose a package to unlock available review platforms.</p></div><Link to="/packages"><Button size="sm">Buy Package</Button></Link></div>}<label className="relative block"><Search size={22} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-primary-600" /><input value={rawSearch} onChange={(event) => setRawSearch(event.target.value)} placeholder="Search for a store..." className="h-16 w-full rounded-2xl border border-primary-100 bg-white pl-10 pr-4 text-base text-primary-950 shadow-[0_5px_18px_rgba(25,104,220,0.08)] outline-none placeholder:text-neutral-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-100" /></label>{filteredPlatforms.length ? <PlatformGrid platforms={filteredPlatforms} currentPackage={query.data.currentPackage} hasActivePackage={activePackage} /> : <EmptyState title="No stores found" />}</></QueryState></div>
}
