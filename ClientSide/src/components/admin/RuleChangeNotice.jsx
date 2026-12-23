export default function RuleChangeNotice({ text = 'Changes apply to new activity only. Existing transactions and active user packages keep their old values.' }) {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-warning-50 p-3 text-xs text-warning-700">
      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warning-500" />
      {text}
    </div>
  )
}
