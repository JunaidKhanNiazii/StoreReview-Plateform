/* eslint-disable react/prop-types */
import { Star } from 'lucide-react'

const labels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent']

export default function RatingStars({ value, onChange, error }) {
  return <div><div className="flex items-center justify-center gap-2 sm:justify-start">{labels.map((label, index) => { const rating = index + 1; return <button key={label} type="button" onClick={() => onChange(rating)} aria-label={`${rating} stars: ${label}`} className={`flex flex-col items-center gap-1 transition ${rating <= value ? 'text-warning-500' : 'text-neutral-300'} hover:scale-105`}><Star size={34} fill="currentColor" strokeWidth={1.5} /><span className="text-[10px] font-semibold">{label}</span></button> })}</div>{error && <p className="mt-2 text-xs font-semibold text-error-600">{error}</p>}</div>
}
