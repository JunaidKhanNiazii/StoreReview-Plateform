/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from 'lucide-react'
import Button from '../../ui/Button.jsx'
import AuditNote from '../AuditNote.jsx'
import BonusRulesList from '../../bonus/BonusRulesList.jsx'

const AREA_LABELS = {
  payment: 'Payment rules',
  bonus: 'Bonus conditions',
  withdrawal: 'Withdrawal rules',
  referral: 'Referral rules',
  task: 'Task rules',
}

export default function RulesEditor({ areas, initialRules, onSave, loading = false }) {
  const [activeArea, setActiveArea] = useState(areas[0] || 'payment')
  const [rules, setRules] = useState(initialRules)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    setRules(initialRules)
    setDirty(false)
  }, [initialRules])

  const setLines = (area, lines) => {
    setRules((current) => ({ ...current, [area]: lines }))
    setDirty(true)
  }

  const addLine = (area) => setLines(area, [...(rules[area] || []), ''])
  const editLine = (area, index, text) => setLines(area, (rules[area] || []).map((line, i) => (i === index ? text : line)))
  const removeLine = (area, index) => setLines(area, (rules[area] || []).filter((_, i) => i !== index))
  const moveLine = (area, index, direction) => {
    const lines = [...(rules[area] || [])]
    const swapWith = direction === 'up' ? index - 1 : index + 1
    if (swapWith < 0 || swapWith >= lines.length) return
    ;[lines[index], lines[swapWith]] = [lines[swapWith], lines[index]]
    setLines(area, lines)
  }

  const handleSave = () => onSave(rules)

  const previewRules = rules[activeArea] || []

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-neutral-800">Rules and conditions</h3>
      <p className="mt-0.5 text-xs text-neutral-500">Edit the rule lines shown to users across the app.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {areas.map((area) => (
          <button
            key={area}
            type="button"
            onClick={() => setActiveArea(area)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              activeArea === area ? 'bg-primary-700 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            {AREA_LABELS[area] || area}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        {(rules[activeArea] || []).map((line, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              value={line}
              onChange={(event) => editLine(activeArea, index, event.target.value)}
              className="h-9 flex-1 rounded-lg border-2 border-neutral-200 px-3 text-sm text-neutral-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
              placeholder="Enter a rule line"
            />
            <button
              type="button"
              aria-label="Move up"
              disabled={index === 0}
              onClick={() => moveLine(activeArea, index, 'up')}
              className="rounded-lg p-1.5 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-30"
            >
              <ArrowUp size={14} />
            </button>
            <button
              type="button"
              aria-label="Move down"
              disabled={index === (rules[activeArea] || []).length - 1}
              onClick={() => moveLine(activeArea, index, 'down')}
              className="rounded-lg p-1.5 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-30"
            >
              <ArrowDown size={14} />
            </button>
            <button
              type="button"
              aria-label="Remove line"
              onClick={() => removeLine(activeArea, index)}
              className="rounded-lg p-1.5 text-error-500 transition hover:bg-error-50"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        <Button variant="ghost" size="sm" onClick={() => addLine(activeArea)}>
          <Plus size={14} /> Add line
        </Button>
      </div>

      <div className="mt-5 rounded-xl border border-neutral-100 bg-neutral-50 p-4">
        <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-neutral-700">
          <Check size={14} className="text-primary-600" /> Preview as user ({AREA_LABELS[activeArea]})
        </p>
        <BonusRulesList rules={previewRules.filter((line) => line.trim())} />
      </div>

      {dirty && (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-warning-50 p-3">
          <span className="text-xs font-semibold text-warning-700">You have unsaved changes.</span>
          <Button variant="ghost" size="sm" onClick={() => { setRules(initialRules); setDirty(false) }}>Discard</Button>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3">
        <AuditNote />
        <Button variant="primary" size="sm" loading={loading} disabled={!dirty} onClick={handleSave}>Save rules</Button>
      </div>
    </section>
  )
}
