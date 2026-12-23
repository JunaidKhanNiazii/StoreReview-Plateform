/* eslint-disable react/prop-types */
import { Check } from 'lucide-react'

export default function TaskStepper({ activeStep, completedSteps, firstLabel }) {
  const steps = [firstLabel, 'Rate & Review', 'Submit']
  return <div className="rounded-3xl border border-primary-100 bg-white p-4 shadow-[0_5px_18px_rgba(25,104,220,0.07)]"><div className="flex items-start justify-between gap-2">{steps.map((label, index) => { const step = index + 1; const complete = completedSteps.includes(step); const unlocked = step === 1 || completedSteps.includes(step - 1); return <div key={label} className="flex flex-1 flex-col items-center gap-2 text-center"><div className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${complete ? 'bg-success-500 text-white' : step === activeStep ? 'bg-primary-700 text-white' : unlocked ? 'bg-primary-50 text-primary-700' : 'bg-neutral-100 text-neutral-400'}`}>{complete ? <Check size={18} /> : step}</div><span className={`text-xs font-semibold ${step === activeStep || complete ? 'text-primary-950' : 'text-neutral-400'}`}>{label}</span></div>})}</div><div className="mt-2 flex items-center px-[12%]">{[1, 2].map((step) => <div key={step} className={`h-1 flex-1 rounded-full ${completedSteps.includes(step) ? 'bg-success-500' : 'bg-neutral-100'}`} />)}</div></div>
}
