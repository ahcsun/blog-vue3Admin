<template>
  <i class="fa" :class="`fa-${name}`" aria-hidden="true"></i>
</template>

<script setup>
import './font-awesome-4.7.0/css/font-awesome.min.css'
defineProps({
  name: {
      type: String,
      required: false,
      default: 'font-awesome'
    }
})
</script>
