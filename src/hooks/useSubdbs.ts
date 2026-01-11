import { getSubdbs } from '../api/client'
import type { SubDBResponse } from '../types/api'
import { useApi } from './useApi'

interface UseSubdbsResult {
  subdbs: string[]
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useSubdbs(): UseSubdbsResult {
  const { data, isLoading, error, refetch } = useApi<SubDBResponse[]>(() => getSubdbs(), [])

  return {
    subdbs: data?.map((s) => s.name) ?? [],
    isLoading,
    error,
    refetch,
  }
}
