# StoresReviewer (Frontend Foundation)

React + Vite + JavaScript foundation for an earning/task-reward platform. Visual design is intentionally minimal/neutral — all colors and fonts live in theme tokens so the UI can be restyled to match screenshots in one place.

## Stack
- React 18 + Vite (JavaScript)
- React Router v6
- Tailwind CSS (theme tokens via CSS variables in `src/styles/theme.css`)
- Axios + @tanstack/react-query
- react-hot-toast, lucide-react
- Context API for auth

## Mock mode
Set `VITE_USE_MOCK=true` in `.env` (see `.env.example`). Every API module returns realistic mock data instead of calling the server. Flip `VITE_USE_MOCK=false` and set `VITE_API_URL` to switch to a real backend.
- Mock login accepts any email/password. Email `admin@test.com` gets role `admin`.
- Mock packages: Plan 1 (Rs. 700), Plan 2 (Rs. 2,000), Plan 3 (Rs. 3,500), Plan 4 (Rs. 6,000).

## Run
```bash
npm install
cp .env.example .env   # then edit if needed
npm run dev            # dev server
npm run build          # production build
npm run lint
```

## Folder structure
```
src/
  api/            axios.js, auth.api.js, user.api.js, package.api.js,
                  task.api.js, wallet.api.js, bonus.api.js, referral.api.js,
                  support.api.js, mockData.js
  context/        AuthContext.jsx
  hooks/          useAuth.js
  routes/         AppRoutes.jsx, ProtectedRoute.jsx, AdminRoute.jsx
  layouts/        AuthLayout.jsx, UserLayout.jsx, AdminLayout.jsx
  pages/
    auth/         Login, Register, VerifyEmail, ForgotPassword, ResetPassword
    user/         Dashboard, Tasks, TaskDetail, Wallet, Packages, BuyPackage,
                  Transactions, Bonuses, Reviews, Team, PaymentMethod,
                  Support, Profile, Notifications
    admin/        Dashboard.jsx
    NotFound.jsx
  components/
    ui/           Button, Input, Modal, Badge, Skeleton
    common/       StatCard, EmptyState, StatusBadge, ConfirmDialog,
                  ImageUpload, QueryState, PageShell
  utils/          formatCurrency.js, formatDate.js, constants.js
  styles/         theme.css
  assets/
```

## Routes
- Public: `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`
- Protected (UserLayout): `/dashboard`, `/tasks`, `/tasks/:id`, `/wallet`, `/packages`, `/packages/buy/:id`, `/transactions`, `/bonuses`, `/reviews`, `/team`, `/payment-method`, `/support`, `/profile`, `/notifications`
- Admin (requires role `admin`): `/admin`
- `/` redirects to `/dashboard`; `*` shows a 404 page.

## Notes
- No money/package/bonus values are hardcoded in components — all values flow through the `api/` layer.
- Every data-driven page shows loading (Skeleton), error and empty states via `QueryState`.
- Placeholder pages show only a title and a one-line note describing what they will contain, so they can be replaced with the real UI later.
```
