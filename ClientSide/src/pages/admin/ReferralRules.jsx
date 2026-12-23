import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import Button from '../../components/ui/Button.jsx'
import AuditNote from '../../components/admin/AuditNote.jsx'
import RuleChangeNotice from '../../components/admin/RuleChangeNotice.jsx'
import referralRulesApi from '../../api/admin/referralRules.api.js'
import SettingsCard from '../../components/admin/referralRules/SettingsCard.jsx'
import MatrixEditor from '../../components/admin/referralRules/MatrixEditor.jsx'
import RuleHistory from '../../components/admin/referralRules/RuleHistory.jsx'

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function ReferralRules() {
  const queryClient = useQueryClient()
  const [draftMatrix, setDraftMatrix] = useState(null)
  const [saveOpen, setSaveOpen] = useState(false)

  const query = useQuery({ queryKey: ['admin', 'referral-rules'], queryFn: referralRulesApi.list })

  const settings = useMemo(() => ({
    levels: query.data?.levels ?? 3,
    autoApproveClean: query.data?.autoApproveClean ?? false,
    requireEmailVerification: query.data?.requireEmailVerification ?? true,
  }), [query.data])

  const workingMatrix = draftMatrix || query.data?.matrix || {}
  const originalMatrix = query.data?.matrix || {}

  const diff = useMemo(() => {
    if (!query.data) return []
    const changes = []
    Object.keys(workingMatrix).forEach((levelKey) => {
      const level = Number(levelKey)
      ;['Plan 1', 'Plan 2', 'Plan 3', 'Plan 4'].forEach((packageName) => {
        const from = originalMatrix[level]?.[packageName] ?? 0
        const to = workingMatrix[level]?.[packageName] ?? 0
        if (from !== to) changes.push({ level, package: packageName, from, to })
      })
    })
    return changes
  }, [query.data, workingMatrix, originalMatrix])

  const hasChanges = diff.length > 0

  const settingsMutation = useMutation({
    mutationFn: referralRulesApi.updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'referral-rules'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'referrals'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'referral-settings'] })
      toast.success('Settings updated')
    },
    onError: (error) => toast.error(error.message || 'Unable to update settings'),
  })

  const saveMutation = useMutation({
    mutationFn: referralRulesApi.saveRules,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'referral-rules'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'referrals'] })
      setDraftMatrix(null)
      setSaveOpen(false)
      toast.success('Referral rules saved as a new version')
    },
    onError: (error) => toast.error(error.message || 'Unable to save rules'),
  })

  const handleLevelsChange = (levels) => {
    settingsMutation.mutate({ levels })
  }

  const handleAutoApproveChange = (autoApproveClean) => {
    settingsMutation.mutate({ autoApproveClean })
  }

  const handleMatrixChange = (next) => setDraftMatrix(next)

  const resetDraft = () => setDraftMatrix(null)

  return (
    <div className="space-y-6">
      <PageHeader title="Referral Rules" subtitle="Set commission amounts (Rs.) per level and package. Changes create a new rule version." />

      {query.isPending && <Skeleton className="h-96 w-full rounded-2xl" />}

      {query.isError && (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-error-200 bg-error-50 p-5">
          <p className="text-sm font-semibold text-error-700">Could not load referral rules.</p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>Try again</Button>
        </div>
      )}

      {!query.isPending && !query.isError && (
        <>
          <SettingsCard
            settings={settings}
            onLevelsChange={handleLevelsChange}
            onAutoApproveChange={handleAutoApproveChange}
            savingLevels={settingsMutation.isPending}
          />

          <p className="rounded-xl bg-neutral-50 p-3 text-sm text-neutral-700">
            Commission is based on the referrer's package at the time the new user registers. Referrers without an active package earn nothing.
          </p>

          <MatrixEditor
            matrix={workingMatrix}
            levels={settings.levels}
            onChange={handleMatrixChange}
          />

          {hasChanges && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary-200 bg-primary-50 p-3">
              <span className="text-sm font-semibold text-primary-800">{diff.length} change{diff.length === 1 ? '' : 's'} to save</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={resetDraft}>Discard</Button>
                <Button variant="primary" size="sm" disabled={saveMutation.isPending} onClick={() => setSaveOpen(true)}>Save rules</Button>
              </div>
            </div>
          )}

          <RuleChangeNotice />

          <RuleHistory history={query.data.ruleHistory} />

          <AuditNote />
        </>
      )}

      <ConfirmDialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        onConfirm={() => saveMutation.mutate(workingMatrix)}
        loading={saveMutation.isPending}
        title="Save referral rules?"
        message={
          <div className="space-y-1.5">
            <p>{diff.length} change{diff.length === 1 ? '' : 's'} will create a new rule version. Existing referral records keep their snapshot.</p>
            <ul className="space-y-1">
              {diff.slice(0, 8).map((cell) => (
                <li key={`${cell.level}-${cell.package}`} className="text-xs text-neutral-600">
                  Level {cell.level} / {cell.package}: {formatRs(cell.from)} to {formatRs(cell.to)}
                </li>
              ))}
              {diff.length > 8 && <li className="text-xs text-neutral-500">...and {diff.length - 8} more</li>}
            </ul>
          </div>
        }
      />
    </div>
  )
}
