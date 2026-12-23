import { LayoutDashboard, ListChecks, User, Users, Wallet } from 'lucide-react'

const navItems = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/tasks', label: 'Review', icon: ListChecks },
  { to: '/team', label: 'Team', icon: Users },
  { to: '/profile', label: 'Profile', icon: User },
]

export default navItems
