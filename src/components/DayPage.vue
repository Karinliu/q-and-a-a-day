<script setup>
import {
  computed,
  nextTick,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  ref,
} from "vue";
import { MONTHS, dayKey, getAnswers, saveAnswer } from "../journal";
import { QUESTIONS } from "../questions";
import { dayImage } from "../theme";
import { TRANSLATIONS } from "../translations";

const props = defineProps({ date: { type: Date, required: true } });

const day = dayKey(props.date);
const year = props.date.getFullYear();
const question = QUESTIONS[day] ?? "";
const translation = TRANSLATIONS[day]?.trim();
const image = dayImage(day);

const answers = ref({});
const answer = ref("");
const status = ref("");
const loading = ref(true);
const textarea = ref(null);

const years = computed(() =>
  [...new Set([...Object.keys(answers.value).map(Number), year])].sort(
    (a, b) => a - b
  )
);

let loaded = false;

async function load() {
  loading.value = true;
  try {
    answers.value = await getAnswers(day);
    answer.value = answers.value[year] ?? "";
    status.value = "";
    loaded = true;
  } catch {
    status.value = "Loading failed, check your internet connection.";
  }
  loading.value = false;
  await nextTick();
  grow();
}

onMounted(load);
onActivated(() => {
  if (loaded) load();
});

function grow() {
  const el = textarea.value?.[0];
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

let saveTimer = null;
let pendingSave = null;

function onInput() {
  grow();
  const text = answer.value;
  pendingSave = () => saveAnswer(year, day, text);
  status.value = "Saving…";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushSave, 700);
}

async function flushSave() {
  clearTimeout(saveTimer);
  if (!pendingSave) return;
  const save = pendingSave;
  pendingSave = null;
  try {
    await save();
    status.value = "Saved";
  } catch {
    status.value = "Saving failed, check your internet connection.";
  }
}

onDeactivated(flushSave);
onBeforeUnmount(flushSave);
</script>

<template>
  <article class="page day-page">
    <header class="day-page__header">
      <div class="day-page__date">
        <span class="day-page__date-number">{{ date.getDate() }}</span>
        <span class="day-page__date-month">{{ MONTHS[date.getMonth()] }}</span>
      </div>
      <div class="day-page__content">
        <figure v-if="image" class="day-page__image">
          <img class="day-page__image-img" :src="image" alt="" />
        </figure>
        <p v-if="question" class="day-page__question">{{ question }}</p>
        <p v-else class="day-page__question day-page__question--empty">No question for this day.</p>
        <p v-if="translation" class="day-page__translation">{{ translation }}</p>
      </div>
    </header>

    <div class="day-page__divider" aria-hidden="true">❦</div>

    <section v-for="y in years" :key="y" class="entry">
      <template v-if="y === year">
        <label :for="`answer-${y}`" class="entry__year">{{ y }}</label>
        <textarea
          :id="`answer-${y}`"
          ref="textarea"
          v-model="answer"
          class="entry__text entry__text--editable"
          rows="4"
          :placeholder="loading ? '' : 'Write your answer here…'"
          :disabled="loading"
          @input="onInput"
        />
      </template>
      <template v-else>
        <span class="entry__year">{{ y }}</span>
        <p class="entry__text">{{ answers[y] }}</p>
      </template>
    </section>

    <p class="hint" aria-live="polite">{{ status }}</p>
  </article>
</template>
