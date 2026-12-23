export default function MethodChips({ methods = [], selectedId, onChange }) {
  const activeMethods = methods.filter((method) => method.active !== false)
  if (activeMethods.length <= 1) return null
  return <div className="flex gap-2 overflow-x-auto">{activeMethods.map((method) => <button type="button" key={method.id} onClick={() => onChange(method.id)} className={`rounded-full px-4 py-2 text-xs font-bold transition ${selectedId === method.id ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700'}`}>{method.name}</button>)}</div>
}
