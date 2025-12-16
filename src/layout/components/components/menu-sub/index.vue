<template>
  <el-sub-menu popper-class="custon-menu--horizontal" :index="menu.path || _uniqueId">
    <template #title>
      <i v-if="menu.icon" :class="`fa fa-${menu.icon}`"></i>
      <i v-if="menu.icon === undefined & !menu.iconSvg" class="fa fa-folder-o"></i>
      <hc-icon-svg v-if="menu.iconSvg" :name="menu.iconSvg" />
      <span>{{ menu.meta.title }}</span>
    </template>
    <template v-for="(child, childIndex) in menu.children">
      <hc-layout-header-aside-menu-item v-if="child.children === undefined" :menu="child" :key="`item_${childIndex}-${child.id}`" />
      <hc-layout-header-aside-menu-sub v-else :menu="child" :key="`sub_${childIndex}-${child.id}`" />
    </template>
  </el-sub-menu>
</template>

<style lang="scss">
.custon-menu--horizontal {
  .el-menu {
    .el-sub-menu.is-active{
      &>.el-sub-menu__title{
        color: #303133;
      }
    }
    .el-menu-item,.el-sub-menu__title {
      color: #909399;
      &.is-active {
        color: #303133 !important;
      }
      &:not(.is-disabled):focus {
        color: #909399;
        background-color: #fff;
      }
    }
  }
}
</style>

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
    default: () => { }
  }
})

</script>
