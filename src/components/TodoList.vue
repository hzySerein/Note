<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTodoStore } from '@/stores/todoStore'
import type { Todo } from '@/types'

const store = useTodoStore()
const newTitle = ref('')
const newPriority = ref<Todo['priority']>('medium')
const newTimeSlot = ref('')
const showForm = ref(false)
const searchQuery = ref('')

const addTodo = () => {
  if (newTitle.value.trim()) {
    store.addTodo(newTitle.value.trim(), newPriority.value, newTimeSlot.value || '')
    newTitle.value = ''
    newTimeSlot.value = ''
    showForm.value = false
  }
}

const clearAll = () => {
  if (confirm('确定要清除所有任务吗？将自动保存到历史记录。')) {
    store.clearTodayTodos()
  }
}

const filteredTodos = computed(() => {
  if (!searchQuery.value.trim()) return store.todos
  const query = searchQuery.value.toLowerCase()
  return store.todos.filter(t => t.title.toLowerCase().includes(query))
})

const priorityColors = {
  high: '#E74C3C',
  medium: '#F39C12',
  low: '#27AE60'
}

const priorityLabels = {
  high: '高',
  medium: '中',
  low: '低'
}

const onDragStart = (e: DragEvent, index: number) => {
  e.dataTransfer?.setData('text/plain', index.toString())
}

const onDragOver = (e: DragEvent) => {
  e.preventDefault()
}

const onDrop = (e: DragEvent, targetIndex: number) => {
  e.preventDefault()
  const sourceIndex = parseInt(e.dataTransfer?.getData('text/plain') || '-1')
  if (sourceIndex >= 0 && sourceIndex !== targetIndex) {
    store.reorderTodos(sourceIndex, targetIndex)
  }
}
</script>

<template>
  <div class="todo-list">
    <div class="todo-header">
      <h3>待办清单</h3>
      <div class="header-actions">
        <button class="history-btn" @click="store.showHistory = true">
          历史
        </button>
        <button class="clear-btn" :disabled="store.todos.length === 0" @click="clearAll">
          清除
        </button>
        <button class="add-btn" @click="showForm = !showForm">
          {{ showForm ? '取消' : '+ 添加' }}
        </button>
      </div>
    </div>

    <div class="search-bar">
      <input
        v-model="searchQuery"
        placeholder="搜索任务..."
        class="search-input"
      />
    </div>

    <Transition name="slide">
      <div v-if="showForm" class="add-form">
        <input
          v-model="newTitle"
          placeholder="输入任务..."
          class="form-input"
          @keyup.enter="addTodo"
          autofocus
        />
        <div class="form-options">
          <div class="option-group">
            <label>优先级：</label>
            <div class="option-buttons">
              <button
                v-for="(label, key) in priorityLabels"
                :key="key"
                :class="['opt-btn', { active: newPriority === key }]"
                :style="{ '--color': priorityColors[key as keyof typeof priorityColors] }"
                @click="newPriority = key as Todo['priority']"
              >
                {{ label }}
              </button>
            </div>
          </div>
          <div class="option-group">
            <label>时间段：</label>
            <input
              v-model="newTimeSlot"
              class="time-input"
            />
          </div>
          <button class="submit-btn" @click="addTodo">添加</button>
        </div>
      </div>
    </Transition>

    <div class="todo-items">
      <TransitionGroup name="todo">
        <div
          v-for="(todo, index) in filteredTodos"
          :key="todo.id"
          :class="['todo-item', { completed: todo.completed }]"
          draggable="true"
          @dragstart="onDragStart($event, index)"
          @dragover="onDragOver"
          @drop="onDrop($event, index)"
        >
          <div class="todo-left">
            <span class="drag-handle">⠿</span>
            <button
              class="check-btn"
              :style="{ borderColor: todo.completed ? '#27AE60' : priorityColors[todo.priority] }"
              @click="store.toggleTodo(todo.id)"
            >
              <span v-if="todo.completed" class="check-icon">✓</span>
            </button>
            <span class="todo-title">{{ todo.title }}</span>
          </div>
          <div class="todo-right">
            <span v-if="todo.timeSlot" class="time-badge">{{ todo.timeSlot }}</span>
            <button class="delete-btn" @click="store.deleteTodo(todo.id)">×</button>
          </div>
        </div>
      </TransitionGroup>

      <div v-if="filteredTodos.length === 0" class="empty-state">
        <p>{{ store.todos.length === 0 ? '暂无待办事项' : '没有匹配的任务' }}</p>
        <p class="empty-sub">{{ store.todos.length === 0 ? '点击上方"添加"按钮创建任务' : '尝试其他搜索词' }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.todo-list {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;
}

.todo-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.todo-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--primary);
}

.header-actions {
  display: flex;
  gap: 8px;
}

.history-btn {
  padding: 6px 12px;
  background: transparent;
  color: var(--accent);
  border: 1px solid var(--accent);
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.history-btn:hover {
  background: var(--accent);
  color: white;
}

.clear-btn {
  padding: 6px 12px;
  background: transparent;
  color: var(--danger);
  border: 1px solid var(--danger);
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.clear-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.clear-btn:hover:not(:disabled) {
  background: var(--danger);
  color: white;
}

.add-btn {
  padding: 6px 16px;
  background: var(--accent);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.add-btn:hover {
  opacity: 0.9;
}

.search-bar {
  margin-bottom: 12px;
}

.search-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 13px;
  outline: none;
}

.search-input:focus {
  border-color: var(--accent);
}

.add-form {
  background: white;
  padding: 16px;
  border-radius: 10px;
  margin-bottom: 12px;
  box-shadow: var(--shadow);
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.form-input:focus {
  border-color: var(--accent);
}

.form-options {
  margin-top: 12px;
}

.option-group {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.option-group label {
  font-size: 12px;
  color: var(--text-light);
  min-width: 50px;
}

.option-buttons {
  display: flex;
  gap: 6px;
}

.opt-btn {
  padding: 4px 12px;
  border: 1px solid var(--border);
  background: white;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.opt-btn:hover,
.opt-btn.active {
  border-color: var(--color);
  background: color-mix(in srgb, var(--color) 10%, white);
  color: var(--color);
}

.time-input {
  flex: 1;
  padding: 6px 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 13px;
  outline: none;
}

.time-input:focus {
  border-color: var(--accent);
}

.submit-btn {
  width: 100%;
  padding: 8px;
  background: var(--accent);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  margin-top: 8px;
}

.todo-items {
  flex: 1;
  overflow-y: auto;
}

.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: white;
  border-radius: 8px;
  margin-bottom: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 0.2s;
  cursor: grab;
}

.todo-item:hover {
  box-shadow: var(--shadow);
}

.todo-item.completed {
  opacity: 0.6;
}

.drag-handle {
  color: var(--text-muted);
  cursor: grab;
  font-size: 16px;
  opacity: 0.3;
  transition: opacity 0.2s;
}

.todo-item:hover .drag-handle {
  opacity: 0.7;
}

.todo-left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.check-btn {
  width: 22px;
  height: 22px;
  border: 2px solid #ddd;
  border-radius: 50%;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
}

.check-btn:hover {
  border-color: var(--accent);
}

.check-icon {
  color: #27AE60;
  font-size: 14px;
  font-weight: bold;
}

.todo-title {
  font-size: 14px;
  color: var(--text);
}

.completed .todo-title {
  text-decoration: line-through;
  color: var(--text-muted);
}

.todo-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.time-badge {
  font-size: 11px;
  color: var(--accent);
  background: rgba(52, 152, 219, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
  white-space: nowrap;
}

.delete-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 18px;
  cursor: pointer;
  border-radius: 4px;
  opacity: 0;
  transition: all 0.2s;
}

.todo-item:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  background: #fee;
  color: var(--danger);
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--text-muted);
}

.empty-state p {
  font-size: 14px;
}

.empty-sub {
  font-size: 12px;
  margin-top: 4px;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  max-height: 0;
  padding: 0 16px;
}

.todo-enter-active,
.todo-leave-active {
  transition: all 0.3s ease;
}

.todo-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.todo-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.todo-move {
  transition: transform 0.3s ease;
}
</style>
