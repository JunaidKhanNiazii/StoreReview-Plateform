import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import taskApi from '../../api/task.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import PlatformBanner from '../../components/tasks/PlatformBanner.jsx'
import StoreCard from '../../components/tasks/StoreCard.jsx'
import { useParams } from 'react-router-dom'

function isPackageOpen(platform, currentPackage) {
  return Boolean(platform?.status === 'active' && currentPackage?.status === 'active' && new Date(currentPackage.expiryDate).getTime() > Date.now() && platform.allowedPackageIds.includes(currentPackage.packageId))
}

export default function PlatformTasks() {
  const { platformId } = useParams()
  const navigate = useNavigate()
  const platformQ = useQuery({ queryKey: ['task-platform', platformId], queryFn: () => taskApi.getPlatform(platformId) })
  const overviewQ = useQuery({ queryKey: ['task-platforms'], queryFn: taskApi.getPlatforms })
  const storesQ = useQuery({ queryKey: ['task-stores', platformId], queryFn: () => taskApi.getStores(platformId), enabled: Boolean(platformQ.data) })
  const [rawSearch, setRawSearch] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setSearch(rawSearch.trim().toLowerCase()), 300)
    return () => clearTimeout(timer)
  }, [rawSearch])

  const open = isPackageOpen(platformQ.data, overviewQ.data?.currentPackage)
  useEffect(() => {
    if (!platformQ.isLoading && !overviewQ.isLoading && platformQ.data && !open) {
      toast.error('This platform is not available for your package.')
      navigate('/tasks', { replace: true })
    }
  }, [navigate, open, overviewQ.isLoading, platformQ.data, platformQ.isLoading])

  const stores = useMemo(() => storesQ.data?.stores ?? [], [storesQ.data?.stores])
  const filteredStores = useMemo(() => stores.filter((store) => store.name.toLowerCase().includes(search)), [search, stores])
  const loading = platformQ.isLoading || overviewQ.isLoading || storesQ.isLoading
  const error = platformQ.error || overviewQ.error || storesQ.error
  const isError = platformQ.isError || overviewQ.isError || storesQ.isError

  if (!loading && platformQ.data && !open) return null

  return <div className="mx-auto max-w-[900px] space-y-4"><QueryState isLoading={loading} isError={isError} error={error} isEmpty={!platformQ.data} emptyTitle="Platform not found"><><PlatformBanner platform={platformQ.data} /><div className="inline-flex rounded-full bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-700">Tasks left today: {storesQ.data?.tasksToday?.left ?? overviewQ.data?.tasksToday?.left} of {storesQ.data?.tasksToday?.limit ?? overviewQ.data?.tasksToday?.limit}</div><label className="relative block"><Search size={19} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-primary-600" /><input value={rawSearch} onChange={(event) => setRawSearch(event.target.value)} placeholder="Search for a store..." className="h-12 w-full rounded-2xl border border-primary-100 bg-white pl-10 pr-4 text-sm text-primary-950 shadow-[0_5px_18px_rgba(25,104,220,0.08)] outline-none placeholder:text-neutral-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-100" /></label>{filteredStores.length ? <div className="grid grid-cols-1 gap-3 lg:grid-cols-2"><StoreCardList stores={filteredStores} /></div> : <EmptyState title="No stores found" />}</></QueryState></div>
}

function StoreCardList({ stores }) {
  return stores.map((store) => <StoreCard key={store.id} store={store} />)
}
