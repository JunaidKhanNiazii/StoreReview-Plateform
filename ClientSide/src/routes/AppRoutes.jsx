import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout.jsx'
import UserLayout from '../layouts/UserLayout.jsx'
import AdminLayout from '../layouts/AdminLayout.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import AdminRoute from './AdminRoute.jsx'
import NotFound from '../pages/NotFound.jsx'

const Login = lazy(() => import('../pages/auth/Login.jsx'))
const Register = lazy(() => import('../pages/auth/Register.jsx'))
const VerifyEmail = lazy(() => import('../pages/auth/VerifyEmail.jsx'))
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword.jsx'))
const ResetPassword = lazy(() => import('../pages/auth/ResetPassword.jsx'))

const Dashboard = lazy(() => import('../pages/user/Dashboard.jsx'))
const Tasks = lazy(() => import('../pages/user/Tasks.jsx'))
const PlatformTasks = lazy(() => import('../pages/user/PlatformTasks.jsx'))
const StoreTask = lazy(() => import('../pages/user/StoreTask.jsx'))
const TaskDetail = lazy(() => import('../pages/user/TaskDetail.jsx'))
const Wallet = lazy(() => import('../pages/user/Wallet.jsx'))
const Packages = lazy(() => import('../pages/user/Packages.jsx'))
const BuyPackage = lazy(() => import('../pages/user/BuyPackage.jsx'))
const Transactions = lazy(() => import('../pages/user/Transactions.jsx'))
const Bonuses = lazy(() => import('../pages/user/Bonuses.jsx'))
const Reviews = lazy(() => import('../pages/user/Reviews.jsx'))
const Team = lazy(() => import('../pages/user/Team.jsx'))
const PaymentMethod = lazy(() => import('../pages/user/PaymentMethod.jsx'))
const Support = lazy(() => import('../pages/user/Support.jsx'))
const SupportTickets = lazy(() => import('../pages/user/SupportTickets.jsx'))
const SupportTicketDetail = lazy(() => import('../pages/user/SupportTicketDetail.jsx'))
const Profile = lazy(() => import('../pages/user/Profile.jsx'))
const Notifications = lazy(() => import('../pages/user/Notifications.jsx'))
const RequestStatus = lazy(() => import('../pages/user/RequestStatus.jsx'))

const AdminDashboard = lazy(() => import('../pages/admin/Dashboard.jsx'))
const AdminPackages = lazy(() => import('../pages/admin/Packages.jsx'))
const AdminPlatforms = lazy(() => import('../pages/admin/Platforms.jsx'))
const AdminStores = lazy(() => import('../pages/admin/Stores.jsx'))
const AdminTasks = lazy(() => import('../pages/admin/Tasks.jsx'))
const AdminSubmissions = lazy(() => import('../pages/admin/Submissions.jsx'))
const AdminPackageRequests = lazy(() => import('../pages/admin/PackageRequests.jsx'))
const AdminWithdrawals = lazy(() => import('../pages/admin/Withdrawals.jsx'))
const AdminReferralApprovals = lazy(() => import('../pages/admin/ReferralApprovals.jsx'))
const AdminBonuses = lazy(() => import('../pages/admin/Bonuses.jsx'))
const AdminReferralRules = lazy(() => import('../pages/admin/ReferralRules.jsx'))
const AdminTransactions = lazy(() => import('../pages/admin/Transactions.jsx'))
const AdminUsers = lazy(() => import('../pages/admin/Users.jsx'))
const AdminUserDetail = lazy(() => import('../pages/admin/UserDetail.jsx'))
const AdminTickets = lazy(() => import('../pages/admin/Tickets.jsx'))
const AdminTicketDetail = lazy(() => import('../pages/admin/TicketDetail.jsx'))
const AdminPaymentMethods = lazy(() => import('../pages/admin/PaymentMethods.jsx'))
const AdminSettings = lazy(() => import('../pages/admin/Settings.jsx'))
const AdminAuditLogs = lazy(() => import('../pages/admin/AuditLogs.jsx'))
const AdminReports = lazy(() => import('../pages/admin/Reports.jsx'))
const AdminAccount = lazy(() => import('../pages/admin/Account.jsx'))
const AdminNotFound = lazy(() => import('../pages/admin/NotFound.jsx'))

function LazyFallback() {
  return (
    <div className="flex h-full items-center justify-center text-neutral-500">
      Loading...
    </div>
  )
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<LazyFallback />}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <UserLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/tasks/platform/:platformId" handle={{ hideBottomNav: true }} element={<PlatformTasks />} />
          <Route path="/tasks/store/:storeId" handle={{ hideBottomNav: true }} element={<StoreTask />} />
          <Route path="/tasks/:id" element={<TaskDetail />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/packages/buy/:id" element={<BuyPackage />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/bonuses" element={<Bonuses />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/team" element={<Team />} />
          <Route path="/payment-method" element={<PaymentMethod />} />
          <Route path="/support" element={<Support />} />
          <Route path="/support/tickets" element={<SupportTickets />} />
          <Route path="/support/tickets/:id" element={<SupportTicketDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/request-status/:type/:id" handle={{ hideBottomNav: true }} element={<RequestStatus />} />
        </Route>

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="packages" element={<AdminPackages />} />
          <Route path="platforms" element={<AdminPlatforms />} />
          <Route path="stores" element={<AdminStores />} />
          <Route path="tasks" element={<AdminTasks />} />
          <Route path="submissions" element={<AdminSubmissions />} />
          <Route path="package-requests" element={<AdminPackageRequests />} />
          <Route path="withdrawals" element={<AdminWithdrawals />} />
          <Route path="referral-approvals" element={<AdminReferralApprovals />} />
          <Route path="bonuses" element={<AdminBonuses />} />
          <Route path="referral-rules" element={<AdminReferralRules />} />
          <Route path="transactions" element={<AdminTransactions />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="users/:id" element={<AdminUserDetail />} />
          <Route path="tickets" element={<AdminTickets />} />
          <Route path="tickets/:id" element={<AdminTicketDetail />} />
          <Route path="payment-methods" element={<AdminPaymentMethods />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="audit-logs" element={<AdminAuditLogs />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="account" element={<AdminAccount />} />
          <Route path="*" element={<AdminNotFound />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
