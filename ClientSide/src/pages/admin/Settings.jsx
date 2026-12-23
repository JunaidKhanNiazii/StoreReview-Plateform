import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import SettingsSection from '../../components/admin/settings/SettingsSection.jsx'
import RulesEditor from '../../components/admin/settings/RulesEditor.jsx'
import settingsApi from '../../api/admin/settings.api.js'

const TABS = [
  { id: 'withdrawals', label: 'Withdrawals', title: 'Withdrawals', description: 'Limits, fees, and processing times for user withdrawals.' },
  { id: 'packages', label: 'Packages', title: 'Packages', description: 'Upgrade windows and expiry notifications.' },
  { id: 'tasks', label: 'Tasks', title: 'Tasks', description: 'Daily limits, session timeouts, and retry behavior.' },
  { id: 'support', label: 'Support', title: 'Support', description: 'Support channels, hours, and ticket limits. Empty URLs hide that card on the user side.' },
  { id: 'team', label: 'Team privacy', title: 'Team privacy', description: 'Contact masking and the site URL used for referral links.' },
  { id: 'maintenance', label: 'Maintenance', title: 'Maintenance', description: 'Toggle maintenance mode with a message shown to users. Admin still works.' },
  { id: 'rules', label: 'Rules', title: 'Rules and conditions', description: 'Edit the rule lines shown to users across the app.' },
]

export default function Settings() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('withdrawals')
  const query = useQuery({ queryKey: ['admin', 'settings'], queryFn: settingsApi.list })

  const updateMutation = useMutation({
    mutationFn: ({ section, values }) => settingsApi.updateSection(section, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] })
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      queryClient.invalidateQueries({ queryKey: ['support-settings'] })
      queryClient.invalidateQueries({ queryKey: ['referral-settings'] })
      toast.success('Settings saved')
    },
    onError: (error) => toast.error(error.message || 'Unable to save settings'),
  })

  const rulesMutation = useMutation({
    mutationFn: settingsApi.updateRules,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] })
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      toast.success('Rules saved')
    },
    onError: (error) => toast.error(error.message || 'Unable to save rules'),
  })

  const handleSave = (section) => (values) => updateMutation.mutate({ section, values })

  if (query.isPending) return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage platform-wide values, limits, and rules." />
      <Skeleton className="h-10 w-full rounded-xl" />
      <Skeleton className="h-96 w-full rounded-2xl" />
    </div>
  )

  if (query.isError) return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage platform-wide values, limits, and rules." />
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
        <p className="text-sm font-semibold text-error-700">Could not load settings.</p>
        <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
      </div>
    </div>
  )

  const s = query.data
  const tab = TABS.find((t) => t.id === activeTab) || TABS[0]

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage platform-wide values, limits, and rules." />

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === t.id ? 'bg-primary-700 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab.id === 'rules' ? (
        <RulesEditor
          areas={settingsApi.getRuleAreas()}
          initialRules={s.rules}
          loading={rulesMutation.isPending}
          onSave={rulesMutation.mutate}
        />
      ) : (
        <SettingsSection
          key={tab.id}
          section={tab.id}
          title={tab.title}
          description={tab.description}
          initial={s[tab.id]}
          loading={updateMutation.isPending}
          onSave={handleSave(tab.id)}
        />
      )}
    </div>
  )
}
