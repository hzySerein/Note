<script setup lang="ts">
import { useTodoStore } from '@/stores/todoStore'

const store = useTodoStore()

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

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
}
</script>

<template>
  <div class="history-view">
    <div class="history-header">
      <h3>历史记录</h3>
      <div class="header-actions">
        <button v-if="store.history.length > 0" class="clear-btn" @click="store.clearHistory()">
          清空历史
        </button>
        <button class="back-btn" @click="store.showHistory = false">
          返回
        </button>
      </div>
    </div>

    <div class="history-content">
      <div v-if="store.history.length === 0" class="empty-state">
        <p>暂无历史记录</p>
        <p class="empty-sub">每天的任务会在清除时自动保存</p>
      </div>

      <div v-for="record in store.history" :key="record.date" class="history-card">
        <div class="card-header">
          <div class="card-date">
            <span class="date-text">{{ formatDate(record.date) }}</span>
            <span class="date-str">{{ record.date }}</span>
          </div>
          <div class="card-stats">
            <span class="stats-text">{{ record.completedCount }}/{{ record.totalCount }} 完成</span>
            <button class="delete-btn" @click="store.deleteHistory(record.date)">×</button>
          </div>
        </div>

        <div class="card-todos">
          <div
            v-for="todo in record.todos"
            :key="todo.id"
            :class="['todo-item', { completed: todo.completed }]"
          >
            <span class="check-icon" :style="{ color: todo.completed ? '#27AE60' : priorityColors[todo.priority] }">
              {{ todo.completed ? '✓' : '○' }}
            </span>
            <span class="todo-title">{{ todo.title }}</span>
            <span v-if="todo.timeSlot" class="time-badge">{{ todo.timeSlot }}</span>
          </div>
        </div>

        <div class="card-progress">
          <div class="progress-bar">
            <div
              class="progress-fill"
              :style="{ width: `${record.totalCount > 0 ? Math.round(record.completedCount / record.totalCount * 100) : 0}%` }"
            ></div>
          </div>
          <span class="progress-text">
            {{ record.totalCount > 0 ? Math.round(record.completedCount / record.totalCount * 100) : 0 }}%
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.history-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.history-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--primary);
}

.header-actions {
  display: flex;
  gap: 8px;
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

.clear-btn:hover {
  background: var(--danger);
  color: white;
}

.back-btn {
  padding: 6px 16px;
  background: var(--accent);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
}

.history-content {
  flex: 1;
  overflow-y: auto;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-muted);
}

.empty-state p {
  font-size: 14px;
}

.empty-sub {
  font-size: 12px;
  margin-top: 4px;
}

.history-card {
  background: white;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.card-date {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.date-text {
  font-size: 14px;
  font-weight: 600;
  color: var(--primary);
}

.date-str {
  font-size: 11px;
  color: var(--text-muted);
}

.card-stats {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stats-text {
  font-size: 12px;
  color: var(--text-light);
}

.delete-btn {
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 16px;
  cursor: pointer;
  border-radius: 4px;
  opacity: 0;
  transition: all 0.2s;
}

.history-card:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  background: #fee;
  color: var(--danger);
}

.card-todos {
  margin-bottom: 12px;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
}

.check-icon {
  font-size: 14px;
  flex-shrink: 0;
}

.todo-title {
  font-size: 13px;
  color: var(--text);
  flex: 1;
}

.completed .todo-title {
  text-decoration: line-through;
  color: var(--text-muted);
}

.time-badge {
  font-size: 10px;
  color: var(--accent);
  background: rgba(52, 152, 219, 0.1);
  padding: 1px 6px;
  border-radius: 3px;
}

.card-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-bar {
  flex: 1;
  height: 4px;
  background: #eee;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent), #2ecc71);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 11px;
  font-weight: 600;
  color: var(--accent);
  min-width: 32px;
  text-align: right;
}
</style>
