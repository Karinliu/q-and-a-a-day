<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { MONTHS } from '../journal'

const props = defineProps({
  selected: { type: Date, required: true },
})
const emit = defineEmits(['pick', 'close'])

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

const today = new Date()
const shown = ref(new Date(props.selected.getFullYear(), props.selected.getMonth(), 1))

const title = computed(() => `${MONTHS[shown.value.getMonth()]} ${shown.value.getFullYear()}`)

// Week starts on Monday: empty cells before the 1st, then every day of the month.
const cells = computed(() => {
  const year = shown.value.getFullYear()
  const month = shown.value.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const count = new Date(year, month + 1, 0).getDate()
  return [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: count }, (_, i) => new Date(year, month, i + 1)),
  ]
})

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

function moveMonth(n) {
  shown.value = new Date(shown.value.getFullYear(), shown.value.getMonth() + n, 1)
}

function onKey(e) {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="calendar" @click.self="emit('close')">
    <div class="calendar__sheet" role="dialog" aria-modal="true" :aria-label="`Choose a date, ${title}`">
      <header class="calendar__header">
        <button class="calendar__nav" aria-label="Previous month" @click="moveMonth(-1)">‹</button>
        <h2 class="calendar__title">{{ title }}</h2>
        <button class="calendar__nav" aria-label="Next month" @click="moveMonth(1)">›</button>
      </header>

      <div class="calendar__grid">
        <span v-for="w in WEEKDAYS" :key="w" class="calendar__weekday">{{ w }}</span>
        <template v-for="(day, i) in cells" :key="i">
          <span v-if="!day" class="calendar__empty" />
          <button
            v-else
            class="calendar__day"
            :class="{
              'calendar__day--today': sameDay(day, today),
              'calendar__day--selected': sameDay(day, selected),
            }"
            :aria-current="sameDay(day, today) ? 'date' : undefined"
            @click="emit('pick', day)"
          >{{ day.getDate() }}</button>
        </template>
      </div>

      <footer class="calendar__footer">
        <button class="calendar__link" @click="emit('pick', new Date(today.getFullYear(), today.getMonth(), today.getDate()))">Today</button>
        <button class="calendar__link" @click="emit('close')">Close</button>
      </footer>
    </div>
  </div>
</template>
