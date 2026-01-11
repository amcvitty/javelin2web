import { describe, expect, it } from 'vitest'
import type { DirectoryEntry } from '../types/api'
import { sortDirectoryEntries } from './sorting'

describe('sortDirectoryEntries', () => {
  it('puts directories before files', () => {
    const entries: DirectoryEntry[] = [
      { name: 'file.py', path: 'file.py', isDirectory: false },
      { name: 'folder', path: 'folder/', isDirectory: true },
    ]
    const sorted = sortDirectoryEntries(entries)

    expect(sorted[0].name).toBe('folder')
    expect(sorted[1].name).toBe('file.py')
  })

  it('sorts directories alphabetically', () => {
    const entries: DirectoryEntry[] = [
      { name: 'zebra', path: 'zebra/', isDirectory: true },
      { name: 'alpha', path: 'alpha/', isDirectory: true },
      { name: 'beta', path: 'beta/', isDirectory: true },
    ]
    const sorted = sortDirectoryEntries(entries)

    expect(sorted.map((e) => e.name)).toEqual(['alpha', 'beta', 'zebra'])
  })

  it('sorts files alphabetically', () => {
    const entries: DirectoryEntry[] = [
      { name: 'z.py', path: 'z.py', isDirectory: false },
      { name: 'a.py', path: 'a.py', isDirectory: false },
      { name: 'm.py', path: 'm.py', isDirectory: false },
    ]
    const sorted = sortDirectoryEntries(entries)

    expect(sorted.map((e) => e.name)).toEqual(['a.py', 'm.py', 'z.py'])
  })

  it('sorts case-insensitively', () => {
    const entries: DirectoryEntry[] = [
      { name: 'Zebra', path: 'Zebra/', isDirectory: true },
      { name: 'alpha', path: 'alpha/', isDirectory: true },
      { name: 'Beta', path: 'Beta/', isDirectory: true },
    ]
    const sorted = sortDirectoryEntries(entries)

    expect(sorted.map((e) => e.name)).toEqual(['alpha', 'Beta', 'Zebra'])
  })

  it('handles mixed directories and files', () => {
    const entries: DirectoryEntry[] = [
      { name: 'z.py', path: 'z.py', isDirectory: false },
      { name: 'a_folder', path: 'a_folder/', isDirectory: true },
      { name: 'a.py', path: 'a.py', isDirectory: false },
      { name: 'z_folder', path: 'z_folder/', isDirectory: true },
    ]
    const sorted = sortDirectoryEntries(entries)

    expect(sorted.map((e) => e.name)).toEqual(['a_folder', 'z_folder', 'a.py', 'z.py'])
  })

  it('returns empty array for empty input', () => {
    expect(sortDirectoryEntries([])).toEqual([])
  })

  it('does not mutate original array', () => {
    const entries: DirectoryEntry[] = [
      { name: 'b', path: 'b/', isDirectory: true },
      { name: 'a', path: 'a/', isDirectory: true },
    ]
    const original = [...entries]
    sortDirectoryEntries(entries)

    expect(entries).toEqual(original)
  })
})
