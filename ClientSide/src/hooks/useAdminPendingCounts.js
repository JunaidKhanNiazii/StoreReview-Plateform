import { useQuery } from '@tanstack/react-query'
import dashboardApi from '../api/admin/dashboard.api.js'

export function useAdminPendingCounts() {
  return useQuery({ queryKey: ['admin', 'pending-counts'], queryFn: dashboardApi.getPendingCounts })
}

export default useAdminPendingCounts
