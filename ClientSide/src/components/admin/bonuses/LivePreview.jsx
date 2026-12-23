/* eslint-disable react/prop-types */

const formatRs = (value) => `Rs. ${Number(value || 0).toLocaleString()}`

export default function LivePreview({ values }) {
  const pkg = values.package || 'All packages'
  const tasks = Number(values.requiredTasks) || 0
  const amount = Number(values.amount) || 0
  const duration = Number(values.durationDays) || 0
  const start = values.startDate || '\u2014'
  const isTaskBased = values.type === 'task_based'

  return (
    <div className="rounded-xl border border-primary-100 bg-primary-50 p-4">
      <p className="text-sm font-semibold text-primary-800">Live preview</p>
      {isTaskBased ? (
        <p className="mt-2 text-sm text-primary-800">
          User on {pkg} completes {tasks} eligible task{tasks === 1 ? '' : 's'} and receives an extra {formatRs(amount)} per task.
          Task payment Rs. 50 + bonus {formatRs(amount)} = {formatRs(50 + amount)}.
        </p>
      ) : (
        <p className="mt-2 text-sm text-primary-800">
          User on {pkg} completes {tasks} eligible task{tasks === 1 ? '' : 's'} and receives {formatRs(amount)}.
        </p>
      )}
      <p className="mt-2 text-xs text-primary-700">
        Available for {duration} days from {start}.
      </p>
    </div>
  )
}
