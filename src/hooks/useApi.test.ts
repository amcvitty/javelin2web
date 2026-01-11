import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useApi } from './useApi'

describe('useApi', () => {
  it('fetches data on mount', async () => {
    const fetcher = vi.fn().mockResolvedValue({ test: 'data' })

    const { result } = renderHook(() => useApi(fetcher))

    expect(result.current.isLoading).toBe(true)

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.data).toEqual({ test: 'data' })
    expect(result.current.error).toBeNull()
  })

  it('handles errors', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('Test error'))

    const { result } = renderHook(() => useApi(fetcher))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.data).toBeNull()
    expect(result.current.error).toBe('Test error')
  })

  it('refetches when refetch is called', async () => {
    let callCount = 0
    const fetcher = vi.fn().mockImplementation(() => {
      callCount++
      return Promise.resolve({ count: callCount })
    })

    const { result } = renderHook(() => useApi(fetcher))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.data).toEqual({ count: 1 })

    await act(async () => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(result.current.data).toEqual({ count: 2 })
    })
  })

  it('refetches when dependencies change', async () => {
    const fetcher = vi.fn().mockImplementation((id: number) => Promise.resolve({ id }))

    const { result, rerender } = renderHook(({ id }) => useApi(() => fetcher(id), [id]), {
      initialProps: { id: 1 },
    })

    await waitFor(() => {
      expect(result.current.data).toEqual({ id: 1 })
    })

    rerender({ id: 2 })

    await waitFor(() => {
      expect(result.current.data).toEqual({ id: 2 })
    })
  })
})
