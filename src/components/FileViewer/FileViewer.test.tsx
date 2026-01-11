import { fireEvent, render, screen } from '@testing-library/react'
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
  }

  it('renders file content', () => {
    render(<FileViewer file={mockFile} isLoading={false} onClose={vi.fn()} />)

    // Content is in a <pre> element, so use a matcher that handles whitespace
    expect(screen.getByText(/def calculate\(\):/)).toBeInTheDocument()
    expect(screen.getByText(/return 42/)).toBeInTheDocument()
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
      value: { data: [1, 2, 3] },
    }
    render(<FileViewer file={fileWithRawValue} isLoading={false} onClose={vi.fn()} />)

    expect(screen.getByText(/"data":/)).toBeInTheDocument()
  })
})
