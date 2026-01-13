import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ObjectResponse } from '../../types/api'
import { FileViewer } from './FileViewer'

describe('FileViewer', () => {
  const mockFile: ObjectResponse = {
    path: 'rates/pricing/model.py',
    value: { content: 'def calculate():\n    return 42' },
    subdb: 'prod',
    version: 3,
    content_type: 'application/json',
    valid_from: '2024-01-15T10:30:00Z',
    created_by: 'alice',
    size: 32,
  }

  it('renders file content', () => {
    const { container } = render(<FileViewer file={mockFile} isLoading={false} onClose={vi.fn()} />)

    // Content is syntax highlighted, so check the code element's text content
    const codeElement = container.querySelector('code')
    expect(codeElement?.textContent).toContain('def')
    expect(codeElement?.textContent).toContain('calculate')
    expect(codeElement?.textContent).toContain('return 42')
  })

  it('renders file metadata', () => {
    render(<FileViewer file={mockFile} isLoading={false} onClose={vi.fn()} />)

    expect(screen.getByText('rates/pricing/model.py')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('prod')).toBeInTheDocument()
    expect(screen.getByText('alice')).toBeInTheDocument()
  })

  it('shows loading state', () => {
    render(<FileViewer file={null} isLoading={true} onClose={vi.fn()} />)

    expect(screen.getByText('Loading file...')).toBeInTheDocument()
  })

  it('shows error message', () => {
    render(<FileViewer file={null} isLoading={false} error="File not found" onClose={vi.fn()} />)

    expect(screen.getByText('File not found')).toBeInTheDocument()
  })

  it('calls onClose when back button is clicked', () => {
    const onClose = vi.fn()
    render(<FileViewer file={mockFile} isLoading={false} onClose={onClose} />)

    fireEvent.click(screen.getByText('Back'))
    expect(onClose).toHaveBeenCalled()
  })

  it('renders null when no file and not loading', () => {
    const { container } = render(<FileViewer file={null} isLoading={false} onClose={vi.fn()} />)

    expect(container.firstChild).toBeNull()
  })

  it('handles non-content value as JSON', () => {
    const fileWithRawValue: ObjectResponse = {
      ...mockFile,
      path: 'data.txt', // Use .txt to avoid syntax highlighting
      value: { data: [1, 2, 3] },
    }
    const { container } = render(
      <FileViewer file={fileWithRawValue} isLoading={false} onClose={vi.fn()} />,
    )

    // Check the pre element contains JSON output
    const preElement = container.querySelector('pre')
    expect(preElement?.textContent).toContain('"data"')
    expect(preElement?.textContent).toContain('[')
  })

  describe('edit mode', () => {
    it('does not show Edit button when canEdit is false', () => {
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={false}
          onStartEdit={vi.fn()}
        />,
      )

      expect(screen.queryByText('Edit')).not.toBeInTheDocument()
    })

    it('does not show Edit button when onSave is not provided', () => {
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onStartEdit={vi.fn()}
        />,
      )

      expect(screen.queryByText('Edit')).not.toBeInTheDocument()
    })

    it('does not show Edit button when onStartEdit is not provided', () => {
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={vi.fn()}
        />,
      )

      expect(screen.queryByText('Edit')).not.toBeInTheDocument()
    })

    it('does not show Edit button for non-text files', () => {
      const fileWithRawValue: ObjectResponse = {
        ...mockFile,
        value: { data: [1, 2, 3] },
      }
      render(
        <FileViewer
          file={fileWithRawValue}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={vi.fn()}
          onStartEdit={vi.fn()}
        />,
      )

      expect(screen.queryByText('Edit')).not.toBeInTheDocument()
    })

    it('shows Edit button when all edit conditions are met', () => {
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={vi.fn()}
          onStartEdit={vi.fn()}
        />,
      )

      expect(screen.getByText('Edit')).toBeInTheDocument()
    })

    it('calls onStartEdit when Edit button is clicked', () => {
      const onStartEdit = vi.fn()
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={vi.fn()}
          onStartEdit={onStartEdit}
        />,
      )

      fireEvent.click(screen.getByText('Edit'))
      expect(onStartEdit).toHaveBeenCalled()
    })

    it('shows edit UI when isEditing is true', () => {
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={vi.fn()}
          onStartEdit={vi.fn()}
          onCancelEdit={vi.fn()}
          isEditing={true}
        />,
      )

      expect(screen.getByLabelText('File content editor')).toBeInTheDocument()
      expect(screen.getByText('Save')).toBeInTheDocument()
      expect(screen.getByText('Cancel')).toBeInTheDocument()
    })

    it('populates textarea with file content when isEditing', () => {
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={vi.fn()}
          onStartEdit={vi.fn()}
          onCancelEdit={vi.fn()}
          isEditing={true}
        />,
      )

      const textarea = screen.getByLabelText('File content editor') as HTMLTextAreaElement
      expect(textarea.value).toBe('def calculate():\n    return 42')
    })

    it('calls onCancelEdit when Cancel is clicked', () => {
      const onCancelEdit = vi.fn()
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={vi.fn()}
          onStartEdit={vi.fn()}
          onCancelEdit={onCancelEdit}
          isEditing={true}
        />,
      )

      fireEvent.click(screen.getByText('Cancel'))
      expect(onCancelEdit).toHaveBeenCalled()
    })

    it('calls onSave with edited content when Save is clicked', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined)
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={onSave}
          onStartEdit={vi.fn()}
          onCancelEdit={vi.fn()}
          isEditing={true}
        />,
      )

      const textarea = screen.getByLabelText('File content editor')
      fireEvent.change(textarea, { target: { value: 'updated content' } })

      fireEvent.click(screen.getByText('Save'))

      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith('updated content')
      })
    })

    it('shows save error message on failure', async () => {
      const onSave = vi.fn().mockRejectedValue(new Error('Network error'))
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={onSave}
          onStartEdit={vi.fn()}
          onCancelEdit={vi.fn()}
          isEditing={true}
        />,
      )

      fireEvent.click(screen.getByText('Save'))

      await waitFor(() => {
        expect(screen.getByText('Network error')).toBeInTheDocument()
      })
    })

    it('shows Saving... text while saving', async () => {
      let resolvePromise: () => void
      const savePromise = new Promise<void>((resolve) => {
        resolvePromise = resolve
      })
      const onSave = vi.fn().mockReturnValue(savePromise)

      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={onSave}
          onStartEdit={vi.fn()}
          onCancelEdit={vi.fn()}
          isEditing={true}
        />,
      )

      fireEvent.click(screen.getByText('Save'))

      expect(screen.getByText('Saving...')).toBeInTheDocument()

      resolvePromise?.()

      await waitFor(() => {
        expect(screen.queryByText('Saving...')).not.toBeInTheDocument()
      })
    })

    it('does not show Edit button when in edit mode', () => {
      render(
        <FileViewer
          file={mockFile}
          isLoading={false}
          onClose={vi.fn()}
          canEdit={true}
          onSave={vi.fn()}
          onStartEdit={vi.fn()}
          onCancelEdit={vi.fn()}
          isEditing={true}
        />,
      )

      expect(screen.queryByText('Edit')).not.toBeInTheDocument()
    })
  })
})
