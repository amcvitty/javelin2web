import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { DirectoryEntry } from '../../types/api'
import { DirectoryBrowser } from './DirectoryBrowser'

describe('DirectoryBrowser', () => {
  const mockEntries: DirectoryEntry[] = [
    { name: 'folder', path: 'folder/', isDirectory: true },
    { name: 'file.py', path: 'file.py', isDirectory: false },
  ]

  it('renders directory entries', () => {
    render(
      <DirectoryBrowser
        entries={mockEntries}
        currentPath=""
        onNavigate={vi.fn()}
        isLoading={false}
      />,
    )

    expect(screen.getByText('folder')).toBeInTheDocument()
    expect(screen.getByText('file.py')).toBeInTheDocument()
  })

  it('calls onNavigate when entry is clicked', () => {
    const onNavigate = vi.fn()
    render(
      <DirectoryBrowser
        entries={mockEntries}
        currentPath=""
        onNavigate={onNavigate}
        isLoading={false}
      />,
    )

    fireEvent.click(screen.getByText('folder'))
    expect(onNavigate).toHaveBeenCalledWith('folder/')
  })

  it('shows loading state', () => {
    render(<DirectoryBrowser entries={[]} currentPath="" onNavigate={vi.fn()} isLoading={true} />)

    expect(screen.getByText('Loading directory...')).toBeInTheDocument()
  })

  it('shows error message', () => {
    render(
      <DirectoryBrowser
        entries={[]}
        currentPath=""
        onNavigate={vi.fn()}
        isLoading={false}
        error="Failed to load"
      />,
    )

    expect(screen.getByText('Failed to load')).toBeInTheDocument()
  })

  it('shows empty message when no entries', () => {
    render(<DirectoryBrowser entries={[]} currentPath="" onNavigate={vi.fn()} isLoading={false} />)

    expect(screen.getByText('No files found.')).toBeInTheDocument()
  })

  it('shows different empty message for subdirectory', () => {
    render(
      <DirectoryBrowser
        entries={[]}
        currentPath="some/path/"
        onNavigate={vi.fn()}
        isLoading={false}
      />,
    )

    expect(screen.getByText('This directory is empty.')).toBeInTheDocument()
  })
})
