<template>
  <div class="hc-container-card">
    <div v-if="$slots.header" class="hc-container-card__header" ref="header">
      <slot name="header"/>
    </div>
    <div class="hc-container-card__body" ref="body">
      <div class="hc-container-card__body-card">
        <slot/>
      </div>
    </div>
    <div v-if="$slots.footer" class="hc-container-card__footer" ref="footer">
      <slot name="footer"/>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from "vue";
import { useScroll } from "./mixins/normal.js";

// 定义 props
const props = defineProps({
  scrollDelay: {
    type: Number,
    required: false,
    default: 10,
  },
});

// 定义 emits
const emit = defineEmits(["scroll"]);

// 使用滚动功能
const { body, addScrollListener, removeScrollListener, scrollToTop } = useScroll(props, emit);

// 暴露方法
defineExpose({
  scrollToTop,
});

// 生命周期
onMounted(() => {
  addScrollListener();
});

onBeforeUnmount(() => {
  removeScrollListener();
});
</script>
