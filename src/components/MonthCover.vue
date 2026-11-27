<script setup>
import { MONTHS } from '../journal';
import { monthImage } from '../theme';
import { SLOGANS } from '../slogans';

const props = defineProps({ month: { type: Number, required: true } })
defineEmits(['open'])

const image = monthImage(props.month)
const slogan = SLOGANS[props.month]?.trim()
</script>

<template>
  <article class="page month-cover" @click="$emit('open')">
    <figure v-if="image" class="month-cover__image">
      <img class="month-cover__image-img" :src="image" alt="">
    </figure>
    <div v-else class="month-cover__ornament" aria-hidden="true">❦</div>
    <h1 class="month-cover__title">{{ MONTHS[month] }}</h1>
    <p v-if="slogan" class="month-cover__slogan">{{ slogan }}</p>
    <p class="month-cover__hint">Turn the page</p>
  </article>
</template>
