<script setup>
import { ref } from 'vue'
import BackupView from './views/BackupView.vue'
import BookView from './views/BookView.vue'

const tabs = [
  { name: 'day', label: 'Today', component: BookView },
  { name: 'backup', label: 'Backup', component: BackupView },
]

const activeTab = ref('day')

function openTab(name) {
  activeTab.value = name
  window.scrollTo(0, 0)
}
</script>

<template>
  <main class="app">
    <KeepAlive>
      <component :is="tabs.find(t => t.name === activeTab).component" />
    </KeepAlive>
  </main>

  <nav class="tabbar">
    <button
      v-for="tab in tabs"
      :key="tab.name"
      class="tabbar__tab"
      :class="{ 'tabbar__tab--active': activeTab === tab.name }"
      @click="openTab(tab.name)"
    >{{ tab.label }}</button>
  </nav>
</template>
