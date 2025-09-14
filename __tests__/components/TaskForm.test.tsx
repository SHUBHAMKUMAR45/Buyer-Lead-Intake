import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import TaskForm from '@/components/tasks/TaskForm'

const mockOnSubmit = jest.fn()

describe('TaskForm', () => {
  beforeEach(() => {
    mockOnSubmit.mockClear()
  })

  it('renders all form fields', () => {
    render(<TaskForm onSubmit={mockOnSubmit} />)
    
    expect(screen.getByLabelText(/task title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/priority/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/due date/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create task/i })).toBeInTheDocument()
  })

  it('shows validation errors for empty required fields', async () => {
    render(<TaskForm onSubmit={mockOnSubmit} />)
    
    const submitButton = screen.getByRole('button', { name: /create task/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/title is required/i)).toBeInTheDocument()
      expect(screen.getByText(/description is required/i)).toBeInTheDocument()
    })

    expect(mockOnSubmit).not.toHaveBeenCalled()
  })

  it('submits form with valid data', async () => {
    render(<TaskForm onSubmit={mockOnSubmit} />)
    
    fireEvent.change(screen.getByLabelText(/task title/i), {
      target: { value: 'Test Task' }
    })
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'Test description' }
    })
    fireEvent.change(screen.getByLabelText(/due date/i), {
      target: { value: '2024-12-31' }
    })

    const submitButton = screen.getByRole('button', { name: /create task/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        title: 'Test Task',
        description: 'Test description',
        priority: 'medium',
        dueDate: '2024-12-31'
      })
    })
  })

  it('populates form with initial data', () => {
    const initialData = {
      title: 'Initial Task',
      description: 'Initial description',
      priority: 'high' as const,
      dueDate: '2024-01-15'
    }

    render(<TaskForm onSubmit={mockOnSubmit} initialData={initialData} />)
    
    expect(screen.getByDisplayValue('Initial Task')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Initial description')).toBeInTheDocument()
    expect(screen.getByDisplayValue('2024-01-15')).toBeInTheDocument()
  })
})