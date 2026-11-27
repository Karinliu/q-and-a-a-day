<script setup>
import { ref } from 'vue'
import { exportAll, importAll } from '../journal'

const message = ref('')
const busy = ref(false)

async function download() {
  busy.value = true
  try {
    const data = await exportAll()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `qa-a-day-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    message.value = ''
  } catch {
    message.value = 'Download failed.'
  }
  busy.value = false
}

async function restore(event) {
  const file = event.target.files[0]
  if (!file) return
  busy.value = true
  try {
    const count = await importAll(JSON.parse(await file.text()))
    message.value = `Backup restored: ${count} answers.`
  } catch {
    message.value = 'This file is not a valid backup.'
  }
  busy.value = false
  event.target.value = ''
}
</script>

<template>
  <article class="page backup">
    <h1 class="backup__title">Backup</h1>
    <p class="hint">Your answers are only stored in this browser. If you clear your browser data, they are gone,
      so download a backup regularly. You can also restore a backup from an earlier version here.</p>
    <div class="backup__actions">
      <button class="button button--primary" :disabled="busy" @click="download">Download backup</button>
      <label class="button button--secondary" :class="{ 'button--disabled': busy }">
        Restore backup
        <input type="file" accept="application/json" hidden :disabled="busy" @change="restore">
      </label>
      <p class="hint" aria-live="polite">{{ message }}</p>
    </div>
  </article>
</template>
