<script setup lang="ts">
import { watch } from 'vue'
import { useTodoStore } from '@/stores/todoStore'

const store = useTodoStore()

const priorityColors = {
  high: '#E74C3C',
  medium: '#F39C12',
  low: '#27AE60'
}

const toggleOnTop = () => {
  store.toggleOnTop()
  if (window.electronAPI?.setOnTop) {
    window.electronAPI.setOnTop(store.isOnTop)
  }
}
</script>

<template>
  <div class="mini-view">
    <div class="mini-header">
      <span class="mini-title">📋 待办</span>
      <div class="mini-actions">
        <button 
          :class="['pin-btn', { active: store.isOnTop }]" 
          @click="toggleOnTop"
          :title="store.isOnTop ? '取消置顶' : '置顶'"
        >
          📌
        </button>
        <button class="expand-btn" @click="store.showMini = false" title="展开">
          ⤢
        </button>
      </div>
    </div>
    
    <div class="mini-body">
      <div class="mini-tasks">
        <div
          v-for="todo in store.todos"
          :key="todo.id"
          :class="['mini-item', { completed: todo.completed }]"
        >
          <button
            class="mini-check"
            :style="{ borderColor: todo.completed ? '#27AE60' : priorityColors[todo.priority] }"
            @click="store.toggleTodo(todo.id)"
          >
            <span v-if="todo.completed" class="check-icon">✓</span>
          </button>
          <span class="mini-title-text">{{ todo.title }}</span>
          <span v-if="todo.timeSlot" class="mini-time">{{ todo.timeSlot }}</span>
        </div>
        
        <div v-if="store.todos.length === 0" class="mini-empty">
          暂无任务
        </div>
      </div>
      
      <div class="mini-stats">
        {{ store.completedCount }}/{{ store.totalCount }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.mini-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(52, 152, 219, 0.3);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.mini-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: linear-gradient(135deg, #2C3E50, #3498DB);
  color: white;
  cursor: move;
  -webkit-app-region: drag;
}

.mini-title {
  font-size: 13px;
  font-weight: 600;
}

.mini-actions {
  display: flex;
  gap: 4px;
  -webkit-app-region: no-drag;
}

.pin-btn,
.expand-btn {
  width: 26px;
  height: 26px;
  border: none;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.pin-btn:hover,
.expand-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.pin-btn.active {
  background: rgba(255, 255, 255, 0.4);
}

.mini-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.mini-tasks {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mini-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: #f8f9fa;
  border-radius: 8px;
  transition: background 0.2s;
}

.mini-item:hover {
  background: rgba(52, 152, 219, 0.1);
}

.mini-item.completed {
  opacity: 0.6;
}

.mini-check {
  width: 22px;
  height: 22px;
  border: 2px solid #ddd;
  border-radius: 50%;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
}

.mini-check:hover {
  border-color: var(--accent);
}

.check-icon {
  color: #27AE60;
  font-size: 14px;
  font-weight: bold;
}

.mini-title-text {
  font-size: 16px;
  color: var(--text);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.completed .mini-title-text {
  text-decoration: line-through;
  color: var(--text-muted);
}

.mini-time {
  font-size: 13px;
  color: var(--accent);
  background: rgba(52, 152, 219, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
  flex-shrink: 0;
}

.mini-empty {
  width: 100%;
  text-align: center;
  padding: 24px;
  color: var(--text-muted);
  font-size: 14px;
}

.mini-stats {
  padding: 6px 12px;
  text-align: center;
  font-size: 11px;
  color: var(--text-light);
  border-top: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.8);
}

.mini-tasks::-webkit-scrollbar {
  width: 4px;
}

.mini-tasks::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 2px;
}
</style>
