import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { labService } from '../services/labService'
import { useAuth } from './useAuth'

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: () => labService.getCategories() })
}

export function useTemplates() {
  return useQuery({ queryKey: ['templates'], queryFn: () => labService.getTemplates() })
}

export function useQuota() {
  const { user } = useAuth()
  return useQuery({ queryKey: ['quota', user?.id], queryFn: () => labService.getQuota() })
}

export function useCreateLab() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: labService.createLab,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quota'] }),
  })
}
