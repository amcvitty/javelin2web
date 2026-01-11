import { describe, expect, it } from 'vitest'
import { extractImmediateChildren, getFileName, getParentPath, isDirectoryPath } from './paths'

describe('getParentPath', () => {
  it('returns empty string for empty path', () => {
    expect(getParentPath('')).toBe('')
  })

  it('returns empty string for root-level file', () => {
    expect(getParentPath('model.py')).toBe('')
  })

  it('returns parent directory for nested file', () => {
    expect(getParentPath('rates/pricing/model.py')).toBe('rates/pricing/')
  })

  it('returns parent directory for directory path', () => {
    expect(getParentPath('rates/pricing/')).toBe('rates/')
  })

  it('returns empty string for first-level directory', () => {
    expect(getParentPath('rates/')).toBe('')
  })
})

describe('getFileName', () => {
  it('returns empty string for empty path', () => {
    expect(getFileName('')).toBe('')
  })

  it('returns filename for root-level file', () => {
    expect(getFileName('model.py')).toBe('model.py')
  })

  it('returns filename for nested file', () => {
    expect(getFileName('rates/pricing/model.py')).toBe('model.py')
  })

  it('returns directory name for directory path', () => {
    expect(getFileName('rates/pricing/')).toBe('pricing')
  })
})

describe('isDirectoryPath', () => {
  it('returns false for file path', () => {
    expect(isDirectoryPath('model.py')).toBe(false)
    expect(isDirectoryPath('rates/pricing/model.py')).toBe(false)
  })

  it('returns true for directory path', () => {
    expect(isDirectoryPath('rates/')).toBe(true)
    expect(isDirectoryPath('rates/pricing/')).toBe(true)
  })

  it('returns false for empty string', () => {
    expect(isDirectoryPath('')).toBe(false)
  })
})

describe('extractImmediateChildren', () => {
  it('extracts root-level children', () => {
    const keys = ['rates/pricing/model.py', 'fx/spot.py', 'README.md']
    const result = extractImmediateChildren(keys, '')

    expect(result).toHaveLength(3)
    expect(result).toContainEqual({ name: 'rates', path: 'rates/', isDirectory: true })
    expect(result).toContainEqual({ name: 'fx', path: 'fx/', isDirectory: true })
    expect(result).toContainEqual({ name: 'README.md', path: 'README.md', isDirectory: false })
  })

  it('extracts children of a directory', () => {
    const keys = [
      'rates/pricing/model.py',
      'rates/pricing/utils.py',
      'rates/curves/ir.py',
      'rates/README.md',
    ]
    const result = extractImmediateChildren(keys, 'rates/')

    expect(result).toHaveLength(3)
    expect(result).toContainEqual({ name: 'pricing', path: 'rates/pricing/', isDirectory: true })
    expect(result).toContainEqual({ name: 'curves', path: 'rates/curves/', isDirectory: true })
    expect(result).toContainEqual({
      name: 'README.md',
      path: 'rates/README.md',
      isDirectory: false,
    })
  })

  it('handles prefix without trailing slash', () => {
    const keys = ['rates/pricing/model.py']
    const result = extractImmediateChildren(keys, 'rates')

    expect(result).toHaveLength(1)
    expect(result).toContainEqual({ name: 'pricing', path: 'rates/pricing/', isDirectory: true })
  })

  it('deduplicates directories', () => {
    const keys = ['rates/pricing/a.py', 'rates/pricing/b.py', 'rates/pricing/c.py']
    const result = extractImmediateChildren(keys, 'rates/')

    expect(result).toHaveLength(1)
    expect(result).toContainEqual({ name: 'pricing', path: 'rates/pricing/', isDirectory: true })
  })

  it('returns empty array for no matching keys', () => {
    const keys = ['fx/spot.py']
    const result = extractImmediateChildren(keys, 'rates/')

    expect(result).toHaveLength(0)
  })

  it('returns empty array for empty keys', () => {
    const result = extractImmediateChildren([], 'rates/')
    expect(result).toHaveLength(0)
  })
})
