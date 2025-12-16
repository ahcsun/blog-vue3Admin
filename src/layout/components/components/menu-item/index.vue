<template>
  <el-menu-item :index="menu.path || _uniqueId">
    <i v-if="menu.icon" :class="`fa fa-${menu.icon}`"></i>
    <i v-if="menu.icon === undefined & !menu.iconSvg" class="fa fa-file-o"></i>
    <hc-icon-svg v-if="menu.iconSvg" :name="menu.icon" />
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
