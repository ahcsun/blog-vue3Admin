<template>
  <svg aria-hidden="true">
    <use :xlink:href="icon"></use>
  </svg>
</template>

<script setup>
import './iconfont'
import { computed } from '@vue/runtime-core'
const props = defineProps({
    name: {
      type: String,
      required: true
    }
})

const icon = computed(()=>`#${props.name}`)

</script>
