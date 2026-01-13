import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, deleteObject, getKeys, getObject, getSubdbs, putObject } from './client'

// Mock fetch globally
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock import.meta.env
vi.stubEnv('VITE_JWT', '')

describe('API Client', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  describe('getSubdbs', () => {
    it('fetches subdbs list', async () => {
      const mockResponse = [{ name: 'prod', is_default: true, created_at: '2024-01-01' }]
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      const result = await getSubdbs()

      expect(mockFetch).toHaveBeenCalledWith('/api/databases/sourcedb/subdbs', expect.any(Object))
      expect(result).toEqual(mockResponse)
    })
  })

  describe('getKeys', () => {
    it('fetches keys with subdb', async () => {
      const mockResponse = { keys: ['file1.py', 'file2.py'], prefix: null }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      const result = await getKeys('prod')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/databases/sourcedb/keys?subdb=prod',
        expect.any(Object),
      )
      expect(result).toEqual(mockResponse)
    })

    it('fetches keys with prefix', async () => {
      const mockResponse = { keys: ['src/file1.py'], prefix: 'src/' }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      const result = await getKeys('prod', 'src/')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/databases/sourcedb/keys?subdb=prod&prefix=src%2F',
        expect.any(Object),
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('getObject', () => {
    it('fetches object by path', async () => {
      const mockResponse = {
        path: 'test.py',
        value: { content: 'print("hello")' },
        subdb: 'prod',
        version: 1,
        content_type: 'application/json',
        valid_from: '2024-01-01',
        created_by: 'alice',
      }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      const result = await getObject('test.py', ['prod'])

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/databases/sourcedb/objects/test.py?subdbs=prod',
        expect.any(Object),
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('putObject', () => {
    it('throws error when no auth token', async () => {
      vi.stubEnv('VITE_JWT', '')

      await expect(putObject('test.py', { content: 'code' }, 'prod')).rejects.toThrow(ApiError)
      await expect(putObject('test.py', { content: 'code' }, 'prod')).rejects.toThrow(
        'Authentication required',
      )
    })

    it('sends PUT request with auth header', async () => {
      vi.stubEnv('VITE_JWT', 'test-token')

      const mockResponse = {
        path: 'test.py',
        value: { content: 'updated code' },
        subdb: 'prod',
        version: 2,
        content_type: 'application/json',
        valid_from: '2024-01-02',
        created_by: 'alice',
      }
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      })

      const result = await putObject('test.py', { content: 'updated code' }, 'prod')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/databases/sourcedb/objects/test.py',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify({ value: { content: 'updated code' }, subdb: 'prod' }),
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token',
            'Content-Type': 'application/json',
          }),
        }),
      )
      expect(result).toEqual(mockResponse)
    })

    it('handles API errors', async () => {
      vi.stubEnv('VITE_JWT', 'test-token')

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
        text: () => Promise.resolve(JSON.stringify({ detail: 'Permission denied' })),
      })

      try {
        await putObject('test.py', { content: 'code' }, 'prod')
        expect.fail('Should have thrown')
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        expect((error as ApiError).status).toBe(403)
        expect((error as ApiError).message).toBe('Permission denied')
      }
    })
  })

  describe('deleteObject', () => {
    it('throws error when no auth token', async () => {
      vi.stubEnv('VITE_JWT', '')

      await expect(deleteObject('test.py', 'prod')).rejects.toThrow(ApiError)
      await expect(deleteObject('test.py', 'prod')).rejects.toThrow('Authentication required')
    })

    it('sends DELETE request with auth header', async () => {
      vi.stubEnv('VITE_JWT', 'test-token')

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
      })

      await deleteObject('test.py', 'prod')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/databases/sourcedb/objects/test.py?subdb=prod',
        expect.objectContaining({
          method: 'DELETE',
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token',
          }),
        }),
      )
    })

    it('handles API errors', async () => {
      vi.stubEnv('VITE_JWT', 'test-token')

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        text: () => Promise.resolve(JSON.stringify({ detail: 'Object not found' })),
      })

      try {
        await deleteObject('nonexistent.py', 'prod')
        expect.fail('Should have thrown')
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        expect((error as ApiError).status).toBe(404)
        expect((error as ApiError).message).toBe('Object not found')
      }
    })
  })

  describe('error handling', () => {
    it('throws ApiError with status code on failure', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        text: () => Promise.resolve(JSON.stringify({ detail: 'Not found' })),
      })

      try {
        await getObject('nonexistent.py', ['prod'])
        expect.fail('Should have thrown')
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError)
        expect((error as ApiError).status).toBe(404)
        expect((error as ApiError).message).toBe('Not found')
      }
    })
  })
})
