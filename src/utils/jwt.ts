interface JwtPayload {
  sub?: string
  [key: string]: unknown
}

export function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const payload = parts[1]
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decoded) as JwtPayload
  } catch {
    return null
  }
}

export function getUserFromJwt(token: string | undefined): string | null {
  if (!token) return null
  const payload = decodeJwtPayload(token)
  return payload?.sub ?? null
}
