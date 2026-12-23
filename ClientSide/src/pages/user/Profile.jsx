import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BarChart3, Check, ChevronRight, Clipboard, Crown, Gift, Mail, Package, Phone, UserRound, CalendarDays, LockKeyhole, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import userApi from '../../api/user.api.js'
import referralApi from '../../api/referral.api.js'
import { useAuth } from '../../hooks/useAuth.js'
import QueryState from '../../components/common/QueryState.jsx'
import ProfileAvatar from '../../components/profile/ProfileAvatar.jsx'
import ProfileBanner from '../../components/profile/ProfileBanner.jsx'
import ProfileInfoRow from '../../components/profile/ProfileInfoRow.jsx'
import EditProfileModal from '../../components/profile/EditProfileModal.jsx'
import ChangePasswordModal from '../../components/profile/ChangePasswordModal.jsx'
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx'
import Button from '../../components/ui/Button.jsx'
import formatCurrency from '../../utils/formatCurrency.js'


function dateLabel(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function daysLeft(value) {
  if (!value) return 0
  return Math.max(0, Math.ceil((new Date(value).getTime() - Date.now()) / 86400000))
}

export default function Profile() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { logout } = useAuth()
  const profileQ = useQuery({ queryKey: ['profile'], queryFn: userApi.getProfile })
  const teamQ = useQuery({ queryKey: ['team'], queryFn: referralApi.getTeam })
  const [editOpen, setEditOpen] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const verification = useMutation({
    mutationFn: userApi.resendVerification,
    onSuccess: () => toast.success('Verification code sent to your email'),
    onError: (e) => toast.error(e?.message || 'Unable to send code'),
  })

  const profile = profileQ.data
  const level = teamQ.data?.stats?.level ?? 1
  const nextLevelAt = teamQ.data?.stats?.referralsToNextLevel ?? 0
  const packageData = profile?.activePackage
  const packageDays = daysLeft(packageData?.expiryDate)
  const copyReferral = async () => {
    await navigator.clipboard.writeText(profile?.referralCode || '')
    toast.success('Copied')
  }
  const confirmLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  if (profileQ.isLoading || teamQ.isLoading) return <QueryState isLoading isError={false} isEmpty={false} skeletonCount={5}>{null}</QueryState>
  if (!profile) return <QueryState isLoading={false} isError={profileQ.isError} error={profileQ.error} isEmpty>{null}</QueryState>
  return <div className="mx-auto max-w-[900px] space-y-4 pb-6"><ProfileBanner onEdit={() => setEditOpen(true)} /><QueryState isLoading={profileQ.isLoading || teamQ.isLoading} isError={profileQ.isError || teamQ.isError} error={profileQ.error || teamQ.error} isEmpty={!profile} skeletonCount={5}><section className="rounded-3xl border border-primary-50 bg-white p-4 shadow-[0_8px_30px_rgba(25,104,220,0.1)] sm:p-6"><div className="flex flex-col items-center text-center"><ProfileAvatar src={profile.avatar} onCamera={() => setEditOpen(true)} /><div className="mt-3 flex flex-wrap items-center justify-center gap-2"><h2 className="font-heading text-3xl font-bold tracking-tight text-primary-950">{profile.name}</h2>{profile.emailVerified ? <span className="inline-flex items-center gap-1 rounded-full bg-success-50 px-2.5 py-1 text-[11px] font-bold text-success-700"><Check size={13} /> Email verified</span> : <button type="button" onClick={() => verification.mutate()} className="rounded-full bg-warning-50 px-2.5 py-1 text-[11px] font-bold text-warning-700">Verify now</button>}</div><span className="mt-2 inline-flex items-center gap-2 rounded-full border border-warning-200 bg-warning-50 px-4 py-1.5 text-sm font-bold text-primary-950"><Crown size={18} className="text-warning-500" /> Level {level}</span></div><div className="mt-5 space-y-2"><ProfileInfoRow icon={UserRound} label="Full Name">{profile.name}</ProfileInfoRow><ProfileInfoRow icon={Mail} label="Email Address"><span className="flex flex-wrap items-center gap-2">{profile.email}<span className={`rounded-full px-2 py-0.5 text-[10px] ${profile.emailVerified ? 'bg-success-50 text-success-700' : 'bg-warning-50 text-warning-700'}`}>{profile.emailVerified ? 'Verified' : 'Unverified'}</span></span></ProfileInfoRow><ProfileInfoRow icon={Phone} label="Phone Number">{profile.phone || 'Not added'}</ProfileInfoRow><ProfileInfoRow icon={Gift} label="Referral Code"><span className="flex flex-wrap items-center gap-2"><span>{profile.referralCode}</span><button type="button" aria-label="Copy referral code" onClick={copyReferral} className="text-primary-600 hover:text-primary-800"><Clipboard size={17} /></button><button type="button" onClick={() => navigate('/team')} className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-primary-600">View Team <ChevronRight size={14} /></button></span></ProfileInfoRow><ProfileInfoRow icon={Package} label="Current Package" onClick={() => navigate('/packages')}>{packageData ? <><div>{packageData.name}</div><div className="text-xs font-medium text-neutral-500">Investment: {formatCurrency(packageData.investment)} · Expires {dateLabel(packageData.expiryDate)} ({packageDays} days left)</div></> : <span className="flex items-center justify-between"><span>No active package</span><span className="text-xs font-bold text-primary-600">Choose a package</span></span>}</ProfileInfoRow><ProfileInfoRow icon={BarChart3} label="Current Level"><div className="flex items-center gap-2">Level {level} <Crown size={18} className="text-warning-500" /></div>{nextLevelAt > 0 && <div className="text-xs font-medium text-neutral-500">{nextLevelAt} more referrals to reach Level {level + 1}</div>}</ProfileInfoRow><ProfileInfoRow icon={CalendarDays} label="Member Since">{dateLabel(profile.createdAt || profile.joinedAt)}</ProfileInfoRow></div></section><section className="rounded-3xl border border-primary-50 bg-white p-4 shadow-[0_5px_22px_rgba(25,104,220,0.07)] sm:p-5"><button type="button" onClick={() => setPasswordOpen(true)} className="flex w-full items-center justify-between text-left"><span className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-primary-50 text-primary-600"><LockKeyhole size={19} /></span><span><span className="block font-bold text-primary-950">Change Password</span><span className="mt-0.5 block text-xs text-neutral-500">Keep your account secure</span></span></span><ChevronRight size={20} className="text-neutral-400" /></button></section><Button variant="outline" onClick={() => setLogoutOpen(true)} className="w-full border-error-200 bg-error-50 text-error-700 hover:bg-error-100"><LogOut size={18} /> Logout</Button></QueryState><EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} profile={profile} /><ChangePasswordModal open={passwordOpen} onClose={() => setPasswordOpen(false)} /><ConfirmDialog open={logoutOpen} onClose={() => setLogoutOpen(false)} onConfirm={confirmLogout} title="Log out?" message="Are you sure you want to log out of your account?" /></div>
}
