<template>
  <el-sub-menu :index="menu.name || _uniqueId">
    <template #title>
      <hc-icon-svg :name="menu.icon"/>
      <span>{{menu.meta.title}}</span>
    </template>
    <template v-for="(child, childIndex) in menu.children">
      <hc-layout-header-aside-menu-item v-if="child.children === undefined" :menu="child" :key="childIndex" />
      <hc-layout-header-aside-menu-sub v-else :menu="child" :key="childIndex + Math.random()"/>
    </template>
  </el-sub-menu>
</template>

<script setup>
import hcLayoutHeaderAsideMenuItem from '../menu-item/index.vue'
import hcLayoutHeaderAsideMenuSub from '../menu-sub/index.vue'

import { ref } from '@vue/reactivity'
import { uniqueId } from 'lodash'
const _uniqueId = ref(uniqueId('hc-menu-empty-'))

defineProps({
    menu: {
      type: Object,
      required: false,
      default: () => {}
    }
})

</script>
