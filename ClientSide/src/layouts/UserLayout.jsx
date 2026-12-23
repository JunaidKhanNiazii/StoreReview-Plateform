/* eslint-disable react/prop-types */
import { Component, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import notificationApi from '../api/notification.api.js'
import Header from '../components/layout/Header.jsx'
import Drawer from '../components/layout/Drawer.jsx'
import BottomNav from '../components/layout/BottomNav.jsx'
import SubPageHeader from '../components/layout/SubPageHeader.jsx'
import { isSubPage } from '../utils/layoutRoutes.js'

export default function UserLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { pathname } = useLocation()
  const subPage = isSubPage(pathname)

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: notificationApi.getUnreadCount,
  })

  return (
    <div className="min-h-screen bg-primary-50">
      <div className="mx-auto flex min-h-screen max-w-[480px] flex-col bg-primary-50 md:max-w-[720px] lg:max-w-none">
        {subPage && <SubPageHeader unreadCount={unreadCount} />}
        <Header unreadCount={unreadCount} onOpenDrawer={() => setDrawerOpen(true)} subPage={subPage} />

        <main className="mx-auto w-full max-w-[900px] flex-1 overflow-y-auto px-5 pb-[110px] pt-4 md:px-0 lg:pb-8 lg:pt-8">
          <RouteErrorBoundary>
            <Outlet />
          </RouteErrorBoundary>
        </main>

        {!subPage && <BottomNav />}
      </div>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} unreadCount={unreadCount} />
    </div>
  )
}

function RouteErrorBoundary({ children }) {
  const location = useLocation()
  const navigate = useNavigate()
  return <RouteErrorBoundaryBase locationKey={location.key} onGoBack={() => navigate(-1)}>{children}</RouteErrorBoundaryBase>
}

class RouteErrorBoundaryBase extends Component {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidUpdate(previousProps) {
    if (previousProps.locationKey !== this.props.locationKey && this.state.hasError) this.setState({ hasError: false, error: null })
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return <div className="mx-auto flex max-w-[560px] flex-col items-center rounded-3xl border border-error-200 bg-white p-8 text-center shadow-sm"><h1 className="font-heading text-xl font-bold text-neutral-800">Something went wrong</h1><p className="mt-2 text-sm text-neutral-500">This page could not be displayed.</p>{import.meta.env.DEV && <p className="mt-2 max-w-full break-words text-xs text-neutral-400">{this.state.error?.message || 'Unknown error'}</p>}<div className="mt-5 flex gap-2"><button type="button" onClick={this.props.onGoBack} className="rounded-xl border-2 border-primary-700 px-4 py-2.5 text-sm font-bold text-primary-700">Go back</button><Link to="/dashboard" className="rounded-xl bg-primary-gradient px-4 py-2.5 text-sm font-bold text-white">Dashboard</Link></div></div>
  }
}
