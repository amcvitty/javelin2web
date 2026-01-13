import { getObjectHistory } from '../api/client'
import type { ObjectHistoryResponse } from '../types/api'
import { useApi } from './useApi'

interface UseObjectHistoryResult {
  history: ObjectHistoryResponse | null
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useObjectHistory(path: string | null, subdbs: string[]): UseObjectHistoryResult {
  const { data, isLoading, error, refetch } = useApi<ObjectHistoryResponse | null>(async () => {
    if (!path) return null
    return getObjectHistory(path, subdbs)
  }, [path, subdbs.join(',')])

  return {
    history: data,
    isLoading: path !== null && isLoading,
    error,
    refetch,
  }
}
