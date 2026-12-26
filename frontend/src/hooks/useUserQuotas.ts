import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { quotaService } from '../services/quotaService'
import type { QuotaLimits } from '../types/quota'

export function useUserQuotas() {
  return useQuery({ queryKey: ['userQuotas'], queryFn: () => quotaService.getUserQuotas() })
}

export function useUpdateLimits() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, limits }: { userId: string; limits: QuotaLimits }) =>
      quotaService.updateLimits(userId, limits),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['userQuotas'] }),
        queryClient.invalidateQueries({ queryKey: ['quota'] }),
      ]),
  })
}
