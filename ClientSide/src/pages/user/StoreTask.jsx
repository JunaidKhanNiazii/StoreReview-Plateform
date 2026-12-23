import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ExternalLink, Lock } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import taskApi from '../../api/task.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import Button from '../../components/ui/Button.jsx'
import TaskStepper from '../../components/tasks/TaskStepper.jsx'
import TaskStoreHeader from '../../components/tasks/TaskStoreHeader.jsx'
import ReviewForm from '../../components/tasks/ReviewForm.jsx'
import SubmitResult from '../../components/tasks/SubmitResult.jsx'
import BonusRulesList from '../../components/bonus/BonusRulesList.jsx'
import formatCurrency from '../../utils/formatCurrency.js'

const labels = { image: 'View', video: 'Watch', link: 'Open' }

export default function StoreTask() {
  const { storeId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [activeStep, setActiveStep] = useState(1)
  const [rating, setRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [imageSeconds, setImageSeconds] = useState(0)
  const [videoPct, setVideoPct] = useState(0)
  const [linkStarted, setLinkStarted] = useState(null)
  const [linkRemaining, setLinkRemaining] = useState(0)
  const [firstStepDone, setFirstStepDone] = useState(false)
  const [stepError, setStepError] = useState('')
  const [rulesOpen, setRulesOpen] = useState(false)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const allowLeaveRef = useRef(false)
  const progressRef = useRef(false)
  const videoRef = useRef(null)
  const visibleRef = useRef(0)
  const furthestRef = useRef(0)
  const stepSentRef = useRef(false)

  // Session shuru (ek hi baar)
  const taskQ = useQuery({
    queryKey: ['task-session', storeId],
    queryFn: () => taskApi.startTask(storeId),
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })
  const data = taskQ.data
  const task = data?.task
  const sessionId = data?.sessionId
  const requirements = data?.requirements || { minViewSeconds: 10, minAwaySeconds: 15, minReviewChars: 20 }
  const hasProgress = firstStepDone || rating > 0 || reviewText.trim().length > 0
  const total = Number(task?.payment || 0) + Number(task?.bonus || 0)

  useEffect(() => { progressRef.current = hasProgress }, [hasProgress])

  // Server ko batao ke step poora ho gaya; wo hi final faisla karta hai
  const tryComplete = async (step) => {
    if (stepSentRef.current || firstStepDone) return
    stepSentRef.current = true
    try {
      await taskApi.completeStep(sessionId, step)
      setFirstStepDone(true)
      setActiveStep(2)
      setStepError('')
    } catch (e) {
      stepSentRef.current = false
      setStepError(e.message)
    }
  }

  // Back button guard
  useEffect(() => {
    if (!data) return undefined
    window.history.pushState({ taskGuard: true }, '', window.location.href)
    const onPopState = () => {
      if (allowLeaveRef.current || !progressRef.current) return
      window.history.pushState({ taskGuard: true }, '', window.location.href)
      setLeaveOpen(true)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [data])

  // IMAGE: tab visible ho to ginti, har 5 sec server ko report
  useEffect(() => {
    if (task?.type !== 'image' || firstStepDone || !sessionId) return undefined
    taskApi.reportProgress(sessionId, { kind: 'image', visibleSeconds: 0 }).catch(() => {})
    const tick = setInterval(() => {
      if (document.visibilityState === 'visible') {
        visibleRef.current += 1
        setImageSeconds(visibleRef.current)
      }
    }, 1000)
    const report = setInterval(() => {
      taskApi.reportProgress(sessionId, { kind: 'image', visibleSeconds: visibleRef.current }).catch(() => {})
    }, 5000)
    return () => { clearInterval(tick); clearInterval(report) }
  }, [firstStepDone, sessionId, task?.type])

  useEffect(() => {
    if (task?.type !== 'image' || firstStepDone || imageSeconds < requirements.minViewSeconds + 1) return
    taskApi.reportProgress(sessionId, { kind: 'image', visibleSeconds: imageSeconds })
      .catch(() => {})
      .finally(() => tryComplete('image_viewed'))
  }, [imageSeconds]) // eslint-disable-line react-hooks/exhaustive-deps

  // VIDEO: aage seek na ho, har 5 sec watched seconds report
  useEffect(() => {
    if (task?.type !== 'video' || firstStepDone || !sessionId) return undefined
    taskApi.reportProgress(sessionId, { kind: 'video', watchedSeconds: 0 }).catch(() => {})
    const report = setInterval(() => {
      const v = videoRef.current
      if (!v || v.paused) return
      taskApi.reportProgress(sessionId, { kind: 'video', watchedSeconds: Math.floor(furthestRef.current) }).catch(() => {})
    }, 3000)
    return () => clearInterval(report)
  }, [firstStepDone, sessionId, task?.type])

  const onVideoTime = (e) => {
    const v = e.currentTarget
    if (v.currentTime > furthestRef.current + 1.5) v.currentTime = furthestRef.current // forward jump roko
    else furthestRef.current = Math.max(furthestRef.current, v.currentTime)
    if (v.duration) setVideoPct(Math.round((furthestRef.current / v.duration) * 100))
  }
  const onVideoEnded = async () => {
    try {
      await taskApi.reportProgress(sessionId, { kind: 'video', watchedSeconds: Math.ceil(furthestRef.current), ended: true })
    } catch { /* server decide karega */ }
    tryComplete('video_watched')
  }

  // LINK: server click record karta hai, away time bhi server dekhta hai
  const openLink = async () => {
    try {
      const { url } = await taskApi.openLink(sessionId)
      setLinkStarted(Date.now())
      setLinkRemaining(requirements.minAwaySeconds)
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (e) {
      toast.error(e.message)
    }
  }
  useEffect(() => {
    if (!linkStarted || firstStepDone) return undefined
    const timer = setInterval(() => {
      const remaining = Math.max(0, requirements.minAwaySeconds - Math.floor((Date.now() - linkStarted) / 1000))
      setLinkRemaining(remaining)
      if (remaining === 0) { clearInterval(timer); tryComplete('link_opened') }
    }, 500)
    return () => clearInterval(timer)
  }, [firstStepDone, linkStarted, requirements.minAwaySeconds]) // eslint-disable-line react-hooks/exhaustive-deps

  const submitMutation = useMutation({
    mutationFn: (payload) => taskApi.submitTask(sessionId, payload),
    onSuccess: () => {
      const platformId = data.store.platformId
      queryClient.invalidateQueries({ queryKey: ['task-stores', platformId] })
      queryClient.invalidateQueries({ queryKey: ['task-platforms'] })
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      setActiveStep(3)
      toast.success('Review submitted for approval.')
    },
    onError: (error) => toast.error(error.code === 'ALREADY_SUBMITTED' ? 'This task was already submitted today.' : error.message || 'Unable to submit review.'),
  })

  const submit = () => {
    if (submitMutation.isPending || !firstStepDone || !rating || reviewText.trim().length < requirements.minReviewChars) return
    submitMutation.mutate({ rating, reviewText })
  }
  const confirmLeave = () => { allowLeaveRef.current = true; setLeaveOpen(false); navigate(-1) }
  const image = task?.imageUrls?.[0]

  const startError = taskQ.error
  return (
    <div className="mx-auto max-w-[900px] space-y-4">
      <QueryState isLoading={taskQ.isLoading} isError={taskQ.isError} error={startError} isEmpty={!data} emptyTitle="Task not found" skeletonCount={5}>
        {task && (
          <>
            <TaskStoreHeader store={data.store} />
            <section className="rounded-3xl border border-primary-100 bg-white p-4 shadow-[0_5px_18px_rgba(25,104,220,0.07)]">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Earning</p><p className="mt-1 font-heading text-xl font-bold text-primary-950">Earn {formatCurrency(task.payment)}</p></div>
                {task.bonus > 0 && <span className="rounded-full bg-success-50 px-3 py-1.5 text-xs font-bold text-success-700">+{formatCurrency(task.bonus)} bonus</span>}
                <div className="text-right"><p className="text-xs text-neutral-500">Total</p><p className="mt-1 font-bold text-primary-700">{formatCurrency(total)}</p></div>
              </div>
            </section>
            <section className="rounded-3xl border border-primary-100 bg-white p-4 shadow-[0_5px_18px_rgba(25,104,220,0.07)]">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Instructions</p>
              <p className="mt-2 text-sm leading-6 text-neutral-600">{task.instructions}</p>
            </section>
            <TaskStepper activeStep={activeStep} completedSteps={firstStepDone ? [1] : []} firstLabel={labels[task.type]} />

            {!firstStepDone && (
              <section className="rounded-3xl border border-primary-100 bg-white p-4 shadow-[0_5px_18px_rgba(25,104,220,0.07)]">
                {task.type === 'image' && (
                  <>
                    <div className="flex min-h-56 items-center justify-center overflow-hidden rounded-2xl bg-primary-50">
                      {image ? <img src={image} alt="Task material" className="max-h-80 w-full object-contain" /> : <div className="text-sm text-neutral-500">Store image material</div>}
                    </div>
                    <p className="mt-3 text-center text-sm font-semibold text-primary-700">
                      {imageSeconds < requirements.minViewSeconds ? `Please view for ${requirements.minViewSeconds - imageSeconds} more seconds` : 'Verifying...'}
                    </p>
                  </>
                )}
                {task.type === 'video' && (
                  <>
                    <video ref={videoRef} src={task.videoUrl} controls controlsList="nodownload noplaybackrate" disablePictureInPicture playsInline
                      onTimeUpdate={onVideoTime} onSeeking={onVideoTime} onEnded={onVideoEnded}
                      onContextMenu={(e) => e.preventDefault()} className="aspect-video w-full rounded-2xl bg-black" />
                    <p className="mt-2 text-center text-xs text-neutral-500">Watch the full video to unlock rating. Watched {videoPct}%</p>
                  </>
                )}
                {task.type === 'link' && (
                  <>
                    <div className="rounded-2xl bg-primary-50 p-5"><ExternalLink size={30} className="text-primary-700" /><p className="mt-2 text-sm text-neutral-600">Open the store link and return after {requirements.minAwaySeconds} seconds.</p></div>
                    <button type="button" onClick={openLink} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-gradient px-4 py-3 font-bold text-white"><ExternalLink size={18} />Open Link</button>
                    {linkStarted && <p className="mt-3 text-center text-sm font-semibold text-primary-700">{linkRemaining ? `${linkRemaining}s remaining` : 'Verifying...'}</p>}
                  </>
                )}
                {stepError && <p className="mt-3 text-center text-xs font-semibold text-error-600">{stepError}</p>}
              </section>
            )}

            {!submitMutation.isSuccess && (
              <ReviewForm locked={!firstStepDone} rating={rating} reviewText={reviewText} minChars={requirements.minReviewChars}
                submitting={false} onRatingChange={setRating} onReviewChange={setReviewText} onSubmit={() => setActiveStep(3)} />
            )}
            {!submitMutation.isSuccess && (
              <section className={`rounded-3xl border border-primary-100 bg-white p-5 shadow-[0_5px_18px_rgba(25,104,220,0.07)] ${activeStep < 3 ? 'opacity-60' : ''}`}>
                <div className="flex items-center gap-2"><h2 className="font-heading text-lg font-bold text-primary-950">Submit</h2>{activeStep < 3 && <Lock size={17} className="text-neutral-500" />}</div>
                <Button type="button" disabled={activeStep < 3} loading={submitMutation.isPending} onClick={submit} rightIcon={ArrowRight} className="mt-4 w-full">Submit Review</Button>
              </section>
            )}
            {submitMutation.isSuccess && <SubmitResult payment={task.payment} bonus={task.bonus} platformId={data.store.platformId} />}

            <section className="rounded-3xl border border-primary-100 bg-white shadow-[0_5px_18px_rgba(25,104,220,0.07)]">
              <button type="button" onClick={() => setRulesOpen((v) => !v)} className="flex w-full items-center justify-between p-4 text-left font-heading font-bold text-primary-950">Task rules<span>{rulesOpen ? '−' : '+'}</span></button>
              {rulesOpen && <div className="border-t border-neutral-100 p-4"><BonusRulesList rules={task.rules || []} /></div>}
            </section>
          </>
        )}
      </QueryState>
      <ConfirmDialog open={leaveOpen} onClose={() => setLeaveOpen(false)} onConfirm={confirmLeave} title="Leave this task?" message="Your progress will be lost." />
    </div>
  )
}