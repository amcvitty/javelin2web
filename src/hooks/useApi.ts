import { useCallback, useEffect, useRef, useState } from 'react'

interface UseApiState<T> {
  data: T | null
  isLoading: boolean
  error: string | null
}

interface UseApiResult<T> extends UseApiState<T> {
  refetch: () => void
}

export function useApi<T>(fetcher: () => Promise<T>, deps: unknown[] = []): UseApiResult<T> {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    isLoading: true,
    error: null,
  })

  // Store fetcher in ref to avoid dependency issues
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const fetchData = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      const data = await fetcherRef.current()
      setState({ data, isLoading: false, error: null })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setState({ data: null, isLoading: false, error: message })
    }
  }, [])

  // Track deps changes
  const depsString = JSON.stringify(deps)

  // biome-ignore lint/correctness/useExhaustiveDependencies: depsString tracks dependency changes intentionally
  useEffect(() => {
    fetchData()
  }, [fetchData, depsString])

  return {
    ...state,
    refetch: fetchData,
  }
}
