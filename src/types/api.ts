// Types derived from OpenAPI spec (openapi.json)

export interface SubDBResponse {
  name: string
  is_default: boolean
  created_at: string
}

export interface KeyInfo {
  path: string
  is_directory: boolean
  size: number
  content_type: string | null
  version: number | null
  valid_from: string | null
  created_by: string | null
  subdb: string | null
}

export interface KeyListResponse {
  keys: KeyInfo[]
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
  size: number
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
  size?: number
  validFrom?: string | null
}
