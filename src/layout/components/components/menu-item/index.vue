<template>
  <el-menu-item :index="menu.name || _uniqueId">
    <hc-icon-svg :name="menu.icon" />
    <template #title>
      <span>{{ menu.meta.title }}</span>
    </template>
  </el-menu-item>
</template>

<script setup>
import { ref } from "@vue/reactivity";
import { uniqueId } from "lodash";

const _uniqueId = ref(uniqueId("hc-menu-empty-"));
defineProps({
  menu: {
    type: Object,
    required: false,
    default: () => {},
  },
});
</script>
