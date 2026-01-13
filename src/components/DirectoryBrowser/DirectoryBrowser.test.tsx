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

  describe('edit and delete actions', () => {
    it('does not show actions column when canEdit is false', () => {
      render(
        <DirectoryBrowser
          entries={mockEntries}
          currentPath=""
          onNavigate={vi.fn()}
          isLoading={false}
          canEdit={false}
        />,
      )

      expect(screen.queryByText('Actions')).not.toBeInTheDocument()
    })

    it('shows actions column when canEdit is true', () => {
      render(
        <DirectoryBrowser
          entries={mockEntries}
          currentPath=""
          onNavigate={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
          isLoading={false}
          canEdit={true}
        />,
      )

      expect(screen.getByText('Actions')).toBeInTheDocument()
    })

    it('shows edit and delete buttons for files when canEdit is true', () => {
      render(
        <DirectoryBrowser
          entries={mockEntries}
          currentPath=""
          onNavigate={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
          isLoading={false}
          canEdit={true}
        />,
      )

      // Should have Edit and Delete buttons for the file entry
      expect(screen.getByText('Edit')).toBeInTheDocument()
      expect(screen.getByText('Delete')).toBeInTheDocument()
    })

    it('calls onEdit when edit button is clicked', () => {
      const onEdit = vi.fn()
      render(
        <DirectoryBrowser
          entries={mockEntries}
          currentPath=""
          onNavigate={vi.fn()}
          onEdit={onEdit}
          onDelete={vi.fn()}
          isLoading={false}
          canEdit={true}
        />,
      )

      fireEvent.click(screen.getByText('Edit'))
      expect(onEdit).toHaveBeenCalledWith('file.py')
    })

    it('calls onDelete when delete button is clicked and confirmed', () => {
      const onDelete = vi.fn()
      vi.spyOn(window, 'confirm').mockReturnValue(true)

      render(
        <DirectoryBrowser
          entries={mockEntries}
          currentPath=""
          onNavigate={vi.fn()}
          onEdit={vi.fn()}
          onDelete={onDelete}
          isLoading={false}
          canEdit={true}
        />,
      )

      fireEvent.click(screen.getByText('Delete'))
      expect(window.confirm).toHaveBeenCalledWith('Delete "file.py"?')
      expect(onDelete).toHaveBeenCalledWith('file.py')
    })

    it('does not call onDelete when delete is cancelled', () => {
      const onDelete = vi.fn()
      vi.spyOn(window, 'confirm').mockReturnValue(false)

      render(
        <DirectoryBrowser
          entries={mockEntries}
          currentPath=""
          onNavigate={vi.fn()}
          onEdit={vi.fn()}
          onDelete={onDelete}
          isLoading={false}
          canEdit={true}
        />,
      )

      fireEvent.click(screen.getByText('Delete'))
      expect(onDelete).not.toHaveBeenCalled()
    })
  })
})
