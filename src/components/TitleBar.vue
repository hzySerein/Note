<script setup lang="ts">
const emit = defineEmits<{
  toggleMini: []
}>()

const today = new Date()
const dateStr = today.toLocaleDateString('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'long'
})

const minimize = () => {
  window.electronAPI.minimize()
}

const close = () => {
  window.electronAPI.close()
}
</script>

<template>
  <div class="title-bar">
    <div class="date-info">
      <span class="date-icon">📅</span>
      <span class="date-text">{{ dateStr }}</span>
    </div>
    
    <div class="window-controls">
      <button 
        class="control-btn"
        @click="emit('toggleMini')"
        title="简化模式"
      >
        ⊡
      </button>
      <button class="control-btn" @click="minimize" title="最小化">
        ─
      </button>
      <button class="control-btn close" @click="close" title="关闭">
        ✕
      </button>
    </div>
  </div>
</template>

<style scoped>
.title-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--primary);
  color: white;
  -webkit-app-region: drag;
}

.date-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-icon {
  font-size: 18px;
}

.date-text {
  font-size: 14px;
  font-weight: 500;
}

.window-controls {
  display: flex;
  gap: 4px;
  -webkit-app-region: no-drag;
}

.control-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: white;
  font-size: 14px;
  cursor: pointer;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.control-btn.close:hover {
  background: var(--danger);
}
</style>
