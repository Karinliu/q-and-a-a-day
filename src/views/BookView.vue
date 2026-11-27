<script setup>
import { computed, onActivated, onBeforeUnmount, onDeactivated, ref } from 'vue'
import CalendarPicker from '../components/CalendarPicker.vue'
import DayPage from '../components/DayPage.vue'
import MonthCover from '../components/MonthCover.vue'

const today = () => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

const date = ref(today())
const onCover = ref(date.value.getDate() === 1)
const direction = ref('next')

const pageKey = computed(() => onCover.value
  ? `cover-${date.value.getFullYear()}-${date.value.getMonth()}`
  : `day-${date.value.toDateString()}`)
const isToday = computed(() => !onCover.value && date.value.getTime() === today().getTime())

function next() {
  direction.value = 'next'
  if (onCover.value) {
    onCover.value = false
  } else {
    date.value = addDays(date.value, 1)
    onCover.value = date.value.getDate() === 1
  }
}

function prev() {
  direction.value = 'prev'
  if (onCover.value) {
    onCover.value = false
    date.value = addDays(date.value, -1)
  } else if (date.value.getDate() === 1) {
    onCover.value = true
  } else {
    date.value = addDays(date.value, -1)
  }
}

function goTo(target) {
  if (!onCover.value && target.getTime() === date.value.getTime()) return
  direction.value = target < date.value ? 'prev' : 'next'
  date.value = target
  onCover.value = false
}

function goToday() {
  goTo(today())
}

const calendarOpen = ref(false)

function onPickDate(day) {
  calendarOpen.value = false
  goTo(day)
}

let touchStart = null

function onTouchStart(e) {
  if (calendarOpen.value || e.target.closest('textarea')) return
  touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY }
}

function onTouchEnd(e) {
  if (!touchStart) return
  const dx = e.changedTouches[0].clientX - touchStart.x
  const dy = e.changedTouches[0].clientY - touchStart.y
  touchStart = null
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return
  dx < 0 ? next() : prev()
}

function onKey(e) {
  if (calendarOpen.value || e.target.closest('textarea, input')) return
  if (e.key === 'ArrowRight') next()
  if (e.key === 'ArrowLeft') prev()
}

onActivated(() => window.addEventListener('keydown', onKey))
onDeactivated(() => window.removeEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="book" @touchstart.passive="onTouchStart" @touchend="onTouchEnd">
    <div class="book__top">
      <button class="book__button" @click="calendarOpen = true">Calendar</button>
      <button v-if="!isToday" class="book__button" @click="goToday">To today</button>
    </div>

    <div class="book__stage">
      <Transition :name="`turn-${direction}`" mode="out-in">
        <MonthCover v-if="onCover" :key="pageKey" :month="date.getMonth()" @open="next" />
        <DayPage v-else :key="pageKey" :date="date" />
      </Transition>
    </div>

    <CalendarPicker
      v-if="calendarOpen"
      :selected="date"
      @pick="onPickDate"
      @close="calendarOpen = false"
    />

    <div class="book__turns">
      <button class="book__button" aria-label="Previous page page" @click="prev">‹ Back</button>
      <button class="book__button" aria-label="Next page" @click="next">Next ›</button>
    </div>
  </div>
</template>
