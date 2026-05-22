import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/shared/lib/api-client';
import { useAuth } from '@/features/auth/hooks/use-auth';
import type { CreateInvoiceFromTextInput, CreateInvoiceManualInput, Invoice } from '@/shared/types/api';

export function useInvoices() {
  const { session } = useAuth();

  return useQuery({
    queryKey: ['invoices'],
    queryFn: () => apiClient.get<Invoice[]>('/invoices', session?.access_token),
    enabled: !!session,
  });
}

export function useInvoice(id: string) {
  const { session } = useAuth();

  return useQuery({
    queryKey: ['invoices', id],
    queryFn: () => apiClient.get<Invoice>(`/invoices/${id}`, session?.access_token),
    enabled: !!session && !!id,
  });
}

export function useCreateInvoiceFromText() {
  const { session } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateInvoiceFromTextInput) =>
      apiClient.post<Invoice>('/invoices/from-text', input, session?.access_token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
  });
}

export function useCreateInvoiceManual() {
  const { session } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateInvoiceManualInput) =>
      apiClient.post<Invoice>('/invoices', input, session?.access_token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useSendInvoice() {
  const { session } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, email }: { id: string; email: string }) =>
      apiClient.post<void>(`/invoices/${id}/send`, { email }, session?.access_token),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['invoices', id] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
  });
}
