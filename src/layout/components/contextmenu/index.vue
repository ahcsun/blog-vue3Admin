<template>
  <div ref="contextmenu" class="hc-contextmenu" v-show="flag" :style="style">
    <slot />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "@vue/runtime-core";
const { visible, x, y } = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  x: {
    type: Number,
    default: 0,
  },
  y: {
    type: Number,
    default: 0,
  },
});
const emit = defineEmits(["update:visible"]),
  contextmenu = ref(null);

const style = computed(() => {
    return {
      left: x + "px",
      top: y + "px",
      display: visible ? "block" : "none ",
    };
  }),
  flag = computed({
    get: () => {
      if (visible) {
        // 注册全局监听事件 [ 目前只考虑鼠标解除触发 ]
        window.addEventListener("mousedown", watchContextmenu);
      }
      return visible;
    },
    set: (newVal) => {
      emit("update:visible", newVal);
    },
  });

function watchContextmenu(event) {
  if (!contextmenu.value.contains(event.target) || event.button !== 0) flag.value = false;
  window.removeEventListener("mousedown", watchContextmenu);
}

onMounted(() => {
  document.querySelector("body").appendChild(contextmenu.value);
});
</script>

<style>
.hc-contextmenu {
  position: absolute;
  padding: 5px 0;
  z-index: 2018;
  background: #fff;
  border: 1px solid #cfd7e5;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}
</style>
