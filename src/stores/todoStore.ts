import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Todo, DayData, HistoryRecord } from '@/types'

const STORAGE_KEY = 'sticky-note-data'
const HISTORY_KEY = 'sticky-note-history'

function getDateStr(): string {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

function loadData(): Record<string, DayData> {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

function saveData(data: Record<string, DayData>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function loadHistory(): HistoryRecord[] {
  try {
    const data = localStorage.getItem(HISTORY_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveHistory(history: HistoryRecord[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
}

export const useTodoStore = defineStore('todo', () => {
  const allData = ref<Record<string, DayData>>(loadData())
  const currentDate = ref(getDateStr())
  const history = ref<HistoryRecord[]>(loadHistory())
  const showHistory = ref(false)
  const showMini = ref(false)
  const isOnTop = ref(true)

  const todayData = computed<DayData>(() => {
    if (!allData.value[currentDate.value]) {
      allData.value[currentDate.value] = {
        date: currentDate.value,
        todos: []
      }
    }
    return allData.value[currentDate.value]
  })

  const todos = computed(() => todayData.value.todos)

  const completedCount = computed(() => todos.value.filter(t => t.completed).length)
  const totalCount = computed(() => todos.value.length)
  const progress = computed(() => totalCount.value === 0 ? 0 : Math.round((completedCount.value / totalCount.value) * 100))

  function addTodo(title: string, priority: Todo['priority'] = 'medium', timeSlot: string = '') {
    todayData.value.todos.push({
      id: generateId(),
      title,
      completed: false,
      priority,
      timeSlot,
      createdAt: Date.now()
    })
    saveData(allData.value)
  }

  function toggleTodo(id: string) {
    const todo = todayData.value.todos.find(t => t.id === id)
    if (todo) {
      todo.completed = !todo.completed
      todo.completedAt = todo.completed ? Date.now() : undefined
      saveData(allData.value)
    }
  }

  function deleteTodo(id: string) {
    const index = todayData.value.todos.findIndex(t => t.id === id)
    if (index > -1) {
      todayData.value.todos.splice(index, 1)
      saveData(allData.value)
    }
  }

  function reorderTodos(fromIndex: number, toIndex: number) {
    const todos = todayData.value.todos
    const [moved] = todos.splice(fromIndex, 1)
    todos.splice(toIndex, 0, moved)
    saveData(allData.value)
  }

  function saveDayToHistory() {
    const today = currentDate.value
    const data = allData.value[today]
    
    if (data && data.todos.length > 0) {
      const existingIndex = history.value.findIndex(h => h.date === today)
      const record: HistoryRecord = {
        date: today,
        todos: [...data.todos],
        completedCount: data.todos.filter(t => t.completed).length,
        totalCount: data.todos.length,
        savedAt: Date.now()
      }
      
      if (existingIndex >= 0) {
        history.value[existingIndex] = record
      } else {
        history.value.unshift(record)
      }
      
      saveHistory(history.value)
    }
  }

  function clearTodayTodos() {
    saveDayToHistory()
    todayData.value.todos = []
    saveData(allData.value)
  }

  function checkAndSaveYesterday() {
    const lastSaveDate = localStorage.getItem('last-save-date')
    const today = getDateStr()
    
    if (lastSaveDate && lastSaveDate !== today) {
      const yesterdayData = allData.value[lastSaveDate]
      if (yesterdayData && yesterdayData.todos.length > 0) {
        const existingIndex = history.value.findIndex(h => h.date === lastSaveDate)
        if (existingIndex < 0) {
          const record: HistoryRecord = {
            date: lastSaveDate,
            todos: [...yesterdayData.todos],
            completedCount: yesterdayData.todos.filter(t => t.completed).length,
            totalCount: yesterdayData.todos.length,
            savedAt: Date.now()
          }
          history.value.unshift(record)
          saveHistory(history.value)
        }
      }
    }
    
    localStorage.setItem('last-save-date', today)
  }

  function deleteHistory(date: string) {
    const index = history.value.findIndex(h => h.date === date)
    if (index > -1) {
      history.value.splice(index, 1)
      saveHistory(history.value)
    }
  }

  function clearHistory() {
    history.value = []
    saveHistory(history.value)
  }

  function exportData(): string {
    return JSON.stringify({
      allData: allData.value,
      history: history.value
    }, null, 2)
  }

  function importData(jsonStr: string): boolean {
    try {
      const data = JSON.parse(jsonStr)
      if (typeof data === 'object' && data !== null) {
        if (data.allData) {
          allData.value = data.allData
          saveData(allData.value)
        }
        if (data.history) {
          history.value = data.history
          saveHistory(history.value)
        }
        return true
      }
      return false
    } catch {
      return false
    }
  }

  function clearAllData() {
    allData.value = {}
    history.value = []
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(HISTORY_KEY)
  }

  function toggleOnTop() {
    isOnTop.value = !isOnTop.value
  }

  checkAndSaveYesterday()

  return {
    todos,
    completedCount,
    totalCount,
    progress,
    history,
    showHistory,
    showMini,
    isOnTop,
    addTodo,
    toggleTodo,
    deleteTodo,
    reorderTodos,
    clearTodayTodos,
    saveDayToHistory,
    deleteHistory,
    clearHistory,
    exportData,
    importData,
    clearAllData,
    toggleOnTop
  }
})
