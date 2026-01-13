import { getObject } from '../api/client'
import type { ObjectResponse } from '../types/api'
import { useApi } from './useApi'

interface UseObjectResult {
  file: ObjectResponse | null
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useObject(
  path: string | null,
  subdbs: string[],
  version?: number,
): UseObjectResult {
  const { data, isLoading, error, refetch } = useApi<ObjectResponse | null>(async () => {
    if (!path) return null
    return getObject(path, subdbs, version)
  }, [path, subdbs.join(','), version])

  return {
    file: data,
    isLoading: path !== null && isLoading,
    error,
    refetch,
  }
}
