'use client'

import { useState, useEffect } from 'react'
import { Task, CreateTask, UpdateTask } from '@/lib/utils/validation'
import { toast } from 'sonner'

interface UseTasksReturn {
  tasks: Task[]
  loading: boolean
  error: string | null
  createTask: (task: CreateTask) => Promise<void>
  updateTask: (id: string, updates: Partial<UpdateTask>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  refreshTasks: () => Promise<void>
}

export function useTasks(): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // In a real app, this would be an API call
      // For demo purposes, we'll use mock data
      const mockTasks: Task[] = [
        {
          id: '1',
          title: 'Implement Authentication',
          description: 'Set up user authentication with Supabase',
          status: 'completed',
          priority: 'high',
          dueDate: '2024-01-15',
          assigneeId: 'user-1',
          createdAt: new Date('2024-01-10'),
          updatedAt: new Date('2024-01-14'),
        },
        {
          id: '2',
          title: 'Design Dashboard',
          description: 'Create responsive dashboard with task statistics',
          status: 'in_progress',
          priority: 'medium',
          dueDate: '2024-01-25',
          assigneeId: 'user-1',
          createdAt: new Date('2024-01-12'),
          updatedAt: new Date('2024-01-20'),
        },
      ]
      
      setTasks(mockTasks)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tasks')
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  const createTask = async (taskData: CreateTask) => {
    try {
      const newTask: Task = {
        id: Date.now().toString(),
        ...taskData,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      setTasks(prev => [newTask, ...prev])
      toast.success('Task created successfully')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create task'
      setError(message)
      toast.error(message)
      throw err
    }
  }

  const updateTask = async (id: string, updates: Partial<UpdateTask>) => {
    try {
      setTasks(prev => prev.map(task => 
        task.id === id 
          ? { ...task, ...updates, updatedAt: new Date() }
          : task
      ))
      toast.success('Task updated successfully')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update task'
      setError(message)
      toast.error(message)
      throw err
    }
  }

  const deleteTask = async (id: string) => {
    try {
      setTasks(prev => prev.filter(task => task.id !== id))
      toast.success('Task deleted successfully')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete task'
      setError(message)
      toast.error(message)
      throw err
    }
  }

  const refreshTasks = async () => {
    await fetchTasks()
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  return {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    refreshTasks,
  }
}