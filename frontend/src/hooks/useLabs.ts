import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { labService } from '../services/labService'
import type { LabAction } from '../types/lab'
import { useAuth } from './useAuth'

export function useLabs() {
  const { user } = useAuth()
  return useQuery({ queryKey: ['labs', user?.id], queryFn: () => labService.getLabs() })
}

export function useLab(id: string) {
  const { user } = useAuth()
  return useQuery({ queryKey: ['lab', user?.id, id], queryFn: () => labService.getLab(id) })
}

export function useLabAction(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (action: LabAction) => labService.runAction(id, action),
    // Refresh even after an error, in case the status changed elsewhere.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['labs'] }),
        queryClient.invalidateQueries({ queryKey: ['lab'] }),
      ]),
  })
}

export function useDeleteLab(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (keepData: boolean) => labService.deleteLab(id, { keepData }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['labs'] }),
        queryClient.invalidateQueries({ queryKey: ['quota'] }),
      ]),
  })
}

/** Fetched only on request, and never kept in the cache afterwards. */
export function useLabAccess(id: string, enabled: boolean) {
  return useQuery({
    queryKey: ['access', id],
    queryFn: () => labService.getAccess(id),
    enabled,
    gcTime: 0,
  })
}
