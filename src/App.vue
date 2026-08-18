<script setup lang="ts">
import { watch } from 'vue'
import { useTodoStore } from './stores/todoStore'
import TitleBar from './components/TitleBar.vue'
import TodoList from './components/TodoList.vue'
import HistoryView from './components/HistoryView.vue'
import MiniView from './components/MiniView.vue'
import StatsBar from './components/StatsBar.vue'

const store = useTodoStore()

const toggleMini = () => {
  store.showMini = !store.showMini
}

watch(() => store.showMini, (isMini) => {
  if (window.electronAPI?.setMiniMode) {
    window.electronAPI.setMiniMode(isMini)
  }
})
</script>

<template>
  <div :class="['app-container', { mini: store.showMini }]">
    <MiniView v-if="store.showMini" />
    <template v-else>
      <TitleBar @toggleMini="toggleMini" />
      <div class="main-content">
        <HistoryView v-if="store.showHistory" />
        <TodoList v-else />
      </div>
      <StatsBar />
    </template>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary: #2C3E50;
  --accent: #3498DB;
  --bg: #FAFAFA;
  --success: #27AE60;
  --warning: #F39C12;
  --danger: #E74C3C;
  --text: #333333;
  --text-light: #666666;
  --text-muted: #999999;
  --border: #E5E5E5;
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

body {
  font-family: 'Microsoft YaHei', sans-serif;
  background: var(--bg);
  color: var(--text);
  user-select: none;
}

.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  background: var(--bg);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}

.app-container.mini {
  background: transparent;
  border: none;
  box-shadow: none;
}

.main-content {
  flex: 1;
  overflow: hidden;
  background: var(--bg);
}

::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #ccc;
}
</style>
