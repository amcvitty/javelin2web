import type {
  KeyListResponse,
  ObjectHistoryResponse,
  ObjectResponse,
  ObjectWrite,
  SubDBResponse,
} from '../types/api'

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

function getAuthToken(): string | undefined {
  return import.meta.env.VITE_JWT
}

async function request<T>(path: string, options?: RequestInit, authToken?: string): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  }

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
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

export async function getObject(
  path: string,
  subdbs: string[],
  version?: number,
): Promise<ObjectResponse> {
  const params = new URLSearchParams({ subdbs: subdbs.join(',') })
  if (version !== undefined) {
    params.set('version', version.toString())
  }
  return request<ObjectResponse>(
    `/databases/${DATABASE}/objects/${encodeURIComponent(path)}?${params}`,
  )
}

export async function getObjectHistory(
  path: string,
  subdbs: string[],
): Promise<ObjectHistoryResponse> {
  const params = new URLSearchParams({ subdbs: subdbs.join(',') })
  return request<ObjectHistoryResponse>(
    `/databases/${DATABASE}/objects/${encodeURIComponent(path)}/history?${params}`,
  )
}

export async function putObject(
  path: string,
  value: unknown,
  subdb: string,
): Promise<ObjectResponse> {
  const token = getAuthToken()
  if (!token) {
    throw new ApiError('Authentication required. Set VITE_JWT environment variable.', 401)
  }

  const body: ObjectWrite = {
    value,
    subdb,
  }

  return request<ObjectResponse>(
    `/databases/${DATABASE}/objects/${encodeURIComponent(path)}`,
    {
      method: 'PUT',
      body: JSON.stringify(body),
    },
    token,
  )
}

export async function deleteObject(path: string, subdb: string): Promise<void> {
  const token = getAuthToken()
  if (!token) {
    throw new ApiError('Authentication required. Set VITE_JWT environment variable.', 401)
  }

  const params = new URLSearchParams({ subdb })

  const response = await fetch(
    `${API_BASE}/databases/${DATABASE}/objects/${encodeURIComponent(path)}?${params}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  )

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
}
