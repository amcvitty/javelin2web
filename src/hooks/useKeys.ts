import { useMemo } from 'react'
import { getKeys } from '../api/client'
import type { DirectoryEntry, KeyListResponse } from '../types/api'
import { extractImmediateChildren } from '../utils/paths'
import { sortDirectoryEntries } from '../utils/sorting'
import { useApi } from './useApi'

interface UseKeysResult {
  entries: DirectoryEntry[]
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useKeys(subdb: string, prefix: string): UseKeysResult {
  const { data, isLoading, error, refetch } = useApi<KeyListResponse>(
    () => getKeys(subdb, prefix),
    [subdb, prefix],
  )

  const entries = useMemo(() => {
    if (!data?.keys) return []
    const children = extractImmediateChildren(data.keys, prefix)
    return sortDirectoryEntries(children)
  }, [data, prefix])

  return {
    entries,
    isLoading,
    error,
    refetch,
  }
}
