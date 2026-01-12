// Types derived from OpenAPI spec (openapi.json)

export interface SubDBResponse {
  name: string
  is_default: boolean
  created_at: string
}

export interface KeyListResponse {
  keys: string[]
  prefix: string | null
}

export interface ObjectResponse {
  path: string
  value: ObjectValue | unknown
  subdb: string
  version: number
  content_type: string
  valid_from: string
  created_by: string
}

export interface ObjectValue {
  content: string
}

export interface ObjectWrite {
  value: unknown
  subdb?: string
  content_type?: string
}

export interface ObjectHistoryResponse {
  path: string
  versions: ObjectResponse[]
}

export interface DatabaseResponse {
  name: string
  subdbs: string[]
  created_at: string
  created_by: string
}

export interface ApiError {
  detail: string | ValidationError[]
}

export interface ValidationError {
  loc: (string | number)[]
  msg: string
  type: string
}

// Derived UI types

export interface DirectoryEntry {
  name: string
  path: string
  isDirectory: boolean
}
