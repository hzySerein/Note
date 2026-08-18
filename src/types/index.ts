export interface Todo {
  id: string
  title: string
  completed: boolean
  priority: 'high' | 'medium' | 'low'
  timeSlot: string
  createdAt: number
  completedAt?: number
}

export interface DayData {
  date: string
  todos: Todo[]
}

export interface HistoryRecord {
  date: string
  todos: Todo[]
  completedCount: number
  totalCount: number
  savedAt: number
}
