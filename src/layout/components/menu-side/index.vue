<template>
  <div class="hc-layout-header-aside-menu-side" ref="sideRef">
    <el-menu :collapse="menuState.asideCollapse" :unique-opened="true" :default-active="active" ref="menu" @select="handleMenuSelect">
      <template v-for="(menu, menuIndex) in menuState.aside">
        <hc-layout-header-aside-menu-item v-if="menu.children === undefined" :menu="menu" :key="`item_${menuIndex}`" />
        <hc-layout-header-aside-menu-sub v-else :menu="menu" :key="`sub_${menuIndex}`" />
      </template>
    </el-menu>
    <div v-if="menuState.aside.length === 0 && !menuState.asideCollapse" class="hc-layout-header-aside-menu-empty">
      <hc-icon name="inbox" />
      <span>没有侧栏菜单</span>
    </div>
  </div>
</template>

<script setup>
import BScroll from 'better-scroll'
import { ref } from "@vue/reactivity"
import { onBeforeUnmount, watch, nextTick } from "@vue/runtime-core"
import { useRouter } from 'vue-router'

import { menuState } from "@/store/modules/menu.js"
import { handleMenuSelect } from "../mixin/menu.js"


import hcLayoutHeaderAsideMenuItem from '../components/menu-item/index.vue'
import hcLayoutHeaderAsideMenuSub from '../components/menu-sub/index.vue'

var active = ref(''), sideRef = ref(null), BS = null, timer = null;

const router = useRouter();


watch(() => menuState.asideCollapse, (newValue, oldValue) => {
  scrollDestroy()
  timer = setTimeout(() => {
    scrollInit()
  }, 500)
})

watch(() => router.currentRoute.value, ({ meta, path }) => {
  active.value = meta.parent ? meta.parent : path;
}, { immediate: true })

const scrollInit = async () => {
  await nextTick()
  BS = new BScroll(sideRef.value, {
    mouseWheel: true,
    click: true,
    // 如果你愿意可以打开显示滚动条
    // scrollbar: {
    //   fade: true,
    //   interactive: false
    // }
  });
},
  scrollDestroy = () => {
    // https://github.com/d2-projects/d2-admin/issues/75
    try {
      BS.destroy();
    } catch (e) {
      // delete BS;
      BS = null;
    }
  }

scrollInit()

onBeforeUnmount(() => {
  scrollDestroy()
  clearTimeout(timer);
})

</script>
