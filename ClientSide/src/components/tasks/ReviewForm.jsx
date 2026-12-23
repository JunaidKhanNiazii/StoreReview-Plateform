/* eslint-disable react/prop-types */
import { ArrowRight, Lock } from 'lucide-react'
import Button from '../ui/Button.jsx'
import RatingStars from './RatingStars.jsx'

export default function ReviewForm({ locked, rating, reviewText, minChars, submitting, onRatingChange, onReviewChange, onSubmit }) {
  const tooShort = reviewText.trim().length > 0 && reviewText.trim().length < minChars
  const ratingError = locked ? '' : rating === 0 ? 'Please select a rating.' : ''
  const textError = locked ? '' : tooShort ? `Please write at least ${minChars} characters.` : ''
  const valid = !locked && rating > 0 && reviewText.trim().length >= minChars
  return <section className={`rounded-3xl border border-primary-100 bg-white p-5 shadow-[0_5px_18px_rgba(25,104,220,0.07)] ${locked ? 'opacity-60' : ''}`}><div className="flex items-center gap-2"><h2 className="font-heading text-lg font-bold text-primary-950">Rate & Review</h2>{locked && <Lock size={17} className="text-neutral-500" />}</div>{locked ? <p className="mt-2 text-sm font-semibold text-neutral-500">Complete the step above first</p> : <><div className="mt-4"><RatingStars value={rating} onChange={onRatingChange} error={ratingError} /></div><textarea value={reviewText} onChange={(event) => onReviewChange(event.target.value)} maxLength={500} minLength={minChars} placeholder="Share your honest experience" rows={5} aria-invalid={Boolean(textError)} className="mt-5 w-full rounded-2xl border border-neutral-200 p-3 text-sm leading-6 text-primary-950 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100" /><div className="mt-2 flex items-center justify-between gap-3 text-xs text-neutral-500"><span className={textError ? 'text-error-600' : ''}>{reviewText.length}/500 {reviewText.trim().length < minChars ? `(minimum ${minChars})` : ''}</span>{textError && <span className="text-error-600">{textError}</span>}</div><Button type="button" disabled={!valid} loading={submitting} onClick={onSubmit} rightIcon={ArrowRight} className="mt-4 w-full">Continue to Submit</Button></>}</section>
}
