import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/lib/api-client';
import { useAuth } from '@/features/auth/hooks/use-auth';
import type { TaxSummary } from '@/shared/types/api';

export function useTaxSummary(year: number) {
  const { session } = useAuth();

  return useQuery({
    queryKey: ['tax', 'summary', year],
    queryFn: () => apiClient.get<TaxSummary>(`/tax/summary?year=${year}`, session?.access_token),
    enabled: !!session,
  });
}
