import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../hooks/useAuth.js'
import referralApi from '../../api/referral.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import TeamBanner from '../../components/team/TeamBanner.jsx'
import TeamStats from '../../components/team/TeamStats.jsx'
import CommissionSummary from '../../components/team/CommissionSummary.jsx'
import ReferralLinkCard from '../../components/team/ReferralLinkCard.jsx'
import TeamMembersTable from '../../components/team/TeamMembersTable.jsx'
import TeamRulesCard from '../../components/team/TeamRulesCard.jsx'
import '../../components/team/team.css'

export default function Team() {
  const { user } = useAuth()
  const [rawSearch, setRawSearch] = useState('')
  const [search, setSearch] = useState('')
  const [activeLevel, setActiveLevel] = useState('all')
  const [visibleCount, setVisibleCount] = useState(10)
  const query = useQuery({ queryKey: ['team'], queryFn: referralApi.getTeam })

  useEffect(() => {
    const timer = setTimeout(() => setSearch(rawSearch.trim().toLowerCase()), 300)
    return () => clearTimeout(timer)
  }, [rawSearch])

  useEffect(() => {
    setVisibleCount(10)
  }, [search, activeLevel])

  const members = useMemo(() => query.data?.members ?? [], [query.data?.members])
  const levels = useMemo(() => [...new Set(members.map((member) => member.level))].sort((a, b) => a - b), [members])
  const filteredMembers = useMemo(() => members.filter((member) => {
    const matchesLevel = activeLevel === 'all' || member.level === activeLevel
    const haystack = `${member.name} ${member.email} ${member.phone}`.toLowerCase()
    return matchesLevel && (!search || haystack.includes(search))
  }), [activeLevel, members, search])
  const visibleMembers = filteredMembers.slice(0, visibleCount)
  const referralLink = `${query.data?.settings?.siteUrl || ''}/register?ref=${user?.referralCode || ''}`

  return <div className="mx-auto max-w-[900px] space-y-4"><TeamBanner /><QueryState isLoading={query.isLoading} isError={query.isError} error={query.error} isEmpty={false} skeletonCount={5}><TeamStats stats={query.data?.stats} /><CommissionSummary stats={query.data?.stats} /><ReferralLinkCard link={referralLink} /><TeamMembersTable members={visibleMembers} levels={levels} activeLevel={activeLevel} onLevelChange={setActiveLevel} search={rawSearch} onSearch={setRawSearch} hasMore={visibleCount < filteredMembers.length} onLoadMore={() => setVisibleCount((count) => count + 10)} maskContacts={Boolean(query.data?.settings?.maskMemberContacts)} /><TeamRulesCard rules={query.data?.rules ?? []} /></QueryState>{query.isLoading && <div className="space-y-3"><Skeleton className="h-28 w-full" /><Skeleton className="h-64 w-full" /></div>}</div>
}
