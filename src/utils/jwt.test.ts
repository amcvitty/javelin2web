import { describe, expect, it } from 'vitest'
import { decodeJwtPayload, getUserFromJwt } from './jwt'

describe('jwt utilities', () => {
  // Test token with payload: {"sub":"alice"}
  const validToken =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbGljZSJ9.OsrmFOnVWfRkxy7Ffqjo0jqirOC8_rD8ceyaTVNy0Mk'

  describe('decodeJwtPayload', () => {
    it('decodes a valid JWT payload', () => {
      const payload = decodeJwtPayload(validToken)

      expect(payload).toEqual({ sub: 'alice' })
    })

    it('returns null for invalid token format', () => {
      expect(decodeJwtPayload('not-a-jwt')).toBeNull()
      expect(decodeJwtPayload('only.two')).toBeNull()
      expect(decodeJwtPayload('')).toBeNull()
    })

    it('returns null for invalid base64', () => {
      expect(decodeJwtPayload('header.!!!invalid!!!.signature')).toBeNull()
    })

    it('returns null for non-JSON payload', () => {
      // "notjson" base64 encoded
      expect(decodeJwtPayload('header.bm90anNvbg==.signature')).toBeNull()
    })
  })

  describe('getUserFromJwt', () => {
    it('extracts username from valid token', () => {
      expect(getUserFromJwt(validToken)).toBe('alice')
    })

    it('returns null for undefined token', () => {
      expect(getUserFromJwt(undefined)).toBeNull()
    })

    it('returns null for invalid token', () => {
      expect(getUserFromJwt('invalid')).toBeNull()
    })

    it('returns null for token without sub claim', () => {
      // Token with payload: {"iat":123}
      const tokenWithoutSub = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjEyM30.signature'
      expect(getUserFromJwt(tokenWithoutSub)).toBeNull()
    })
  })
})
