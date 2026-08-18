<script setup lang="ts">
import { ref } from 'vue'
import { useTodoStore } from '@/stores/todoStore'

const store = useTodoStore()
const showSettings = ref(false)
const importStatus = ref('')

const exportData = () => {
  const data = store.exportData()
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sticky-note-backup-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const importData = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        if (store.importData(content)) {
          importStatus.value = '导入成功'
          setTimeout(() => importStatus.value = '', 2000)
        } else {
          importStatus.value = '导入失败：文件格式错误'
          setTimeout(() => importStatus.value = '', 3000)
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}

const clearData = () => {
  if (confirm('确定要清除所有数据吗？此操作不可恢复。')) {
    store.clearAllData()
  }
}
</script>

<template>
  <div class="stats-bar">
    <div class="stats-left">
      <span class="stats-label">今日完成</span>
      <span class="stats-count">{{ store.completedCount }}/{{ store.totalCount }}</span>
    </div>
    
    <div class="progress-bar">
      <div 
        class="progress-fill"
        :style="{ width: `${store.progress}%` }"
      ></div>
    </div>
    
    <div class="stats-right">
      <span class="stats-percent">{{ store.progress }}%</span>
      <button class="settings-btn" @click="showSettings = !showSettings" title="数据管理">
        ⚙
      </button>
    </div>

    <Transition name="popup">
      <div v-if="showSettings" class="settings-popup">
        <div class="settings-header">
          <span>数据管理</span>
          <button class="close-btn" @click="showSettings = false">×</button>
        </div>
        <div class="settings-content">
          <button class="action-btn" @click="exportData">
            📥 导出数据
          </button>
          <button class="action-btn" @click="importData">
            📤 导入数据
          </button>
          <button class="action-btn danger" @click="clearData">
            🗑️ 清除数据
          </button>
          <p v-if="importStatus" class="import-status">{{ importStatus }}</p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.stats-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  background: white;
  border-top: 1px solid var(--border);
  position: relative;
}

.stats-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stats-label {
  font-size: 12px;
  color: var(--text-light);
}

.stats-count {
  font-size: 13px;
  font-weight: 600;
  color: var(--primary);
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: #eee;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent), #2ecc71);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.stats-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stats-percent {
  font-size: 13px;
  font-weight: 600;
  color: var(--accent);
  min-width: 36px;
  text-align: right;
}

.settings-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  font-size: 16px;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.2s;
}

.settings-btn:hover {
  background: #f0f0f0;
}

.settings-popup {
  position: absolute;
  bottom: 100%;
  right: 16px;
  width: 200px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  margin-bottom: 8px;
  overflow: hidden;
}

.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  font-size: 14px;
  font-weight: 600;
}

.close-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  font-size: 18px;
  cursor: pointer;
  color: var(--text-muted);
}

.settings-content {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.action-btn {
  padding: 8px 12px;
  border: 1px solid var(--border);
  background: white;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f5f5f5;
  border-color: var(--accent);
}

.action-btn.danger {
  color: var(--danger);
  border-color: #fcc;
}

.action-btn.danger:hover {
  background: #fff5f5;
}

.import-status {
  font-size: 12px;
  color: var(--success);
  text-align: center;
  margin-top: 4px;
}

.popup-enter-active,
.popup-leave-active {
  transition: all 0.2s ease;
}

.popup-enter-from,
.popup-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
