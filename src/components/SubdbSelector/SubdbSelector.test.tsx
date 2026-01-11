import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SubdbSelector } from './SubdbSelector'

describe('SubdbSelector', () => {
  const defaultProps = {
    subdbs: ['prod', 'dev', 'feature-branch'],
    selected: 'prod',
    onChange: vi.fn(),
  }

  it('renders all subdbs as options', () => {
    render(<SubdbSelector {...defaultProps} />)

    expect(screen.getByRole('option', { name: 'prod' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'dev' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'feature-branch' })).toBeInTheDocument()
  })

  it('shows selected subdb', () => {
    render(<SubdbSelector {...defaultProps} selected="dev" />)

    const select = screen.getByRole('combobox')
    expect(select).toHaveValue('dev')
  })

  it('calls onChange when selection changes', () => {
    const onChange = vi.fn()
    render(<SubdbSelector {...defaultProps} onChange={onChange} />)

    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'dev' } })

    expect(onChange).toHaveBeenCalledWith('dev')
  })

  it('disables select when disabled prop is true', () => {
    render(<SubdbSelector {...defaultProps} disabled />)

    const select = screen.getByRole('combobox')
    expect(select).toBeDisabled()
  })

  it('renders label', () => {
    render(<SubdbSelector {...defaultProps} />)

    expect(screen.getByText('Branch:')).toBeInTheDocument()
  })
})
