import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/lib/api-client';
import { useAuth } from '@/features/auth/hooks/use-auth';
import type { DashboardSummary } from '@/shared/types/api';

export function useDashboard() {
  const { session } = useAuth();

  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () =>
      apiClient.get<DashboardSummary>('/dashboard/summary', session?.access_token),
    enabled: !!session,
  });
}
