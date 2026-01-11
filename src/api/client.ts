import type { KeyListResponse, ObjectResponse, SubDBResponse } from '../types/api'

const API_BASE = '/api'
const DATABASE = 'sourcedb'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  if (!response.ok) {
    const errorText = await response.text()
    let message = `Request failed: ${response.status}`
    try {
      const errorJson = JSON.parse(errorText)
      message = errorJson.detail || message
    } catch {
      if (errorText) {
        message = errorText
      }
    }
    throw new ApiError(message, response.status)
  }

  return response.json()
}

export async function getSubdbs(): Promise<SubDBResponse[]> {
  return request<SubDBResponse[]>(`/databases/${DATABASE}/subdbs`)
}

export async function getKeys(subdb: string, prefix?: string): Promise<KeyListResponse> {
  const params = new URLSearchParams({ subdb })
  if (prefix) {
    params.set('prefix', prefix)
  }
  return request<KeyListResponse>(`/databases/${DATABASE}/keys?${params}`)
}

export async function getObject(path: string, subdbs: string[]): Promise<ObjectResponse> {
  const params = new URLSearchParams({ subdbs: subdbs.join(',') })
  return request<ObjectResponse>(
    `/databases/${DATABASE}/objects/${encodeURIComponent(path)}?${params}`,
  )
}
