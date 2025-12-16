<template>
  <div class="hc-theme-header-menu" ref="pageRef" :class="{ 'is-scrollable': isScroll }">
    <div class="hc-theme-header-menu__content" ref="contentRef">
      <div class="hc-theme-header-menu__scroll" ref="scrollRef" :style="'transform: translateX(' + currentTranslateX + 'px);'">
        <el-menu :ellipsis="false" mode="horizontal" :default-active="active" @select="handleMenuSelect">
          <template v-for="(menu, menuIndex) in menuState.header">
            <hc-layout-header-aside-menu-item v-if="menu.children === undefined || menu.children.length === 0" :menu="menu" :key="`item_${menuIndex}-${menu.id}`" />
            <hc-layout-header-aside-menu-sub v-else :menu="menu" :key="`sub_${menuIndex}-${menu.id}`" />
          </template>
        </el-menu>
      </div>
    </div>
    <div v-if="isScroll" class="hc-theme-header-menu__prev" @click="scroll('left')">
      <i class="fa fa-angle-left"></i>
    </div>
    <div v-if="isScroll" class="hc-theme-header-menu__next" @click="scroll('right')">
      <i class="fa fa-angle-right"></i>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, watch, nextTick } from "@vue/runtime-core";
import { ref } from "@vue/reactivity";
import { useRoute } from "vue-router";
import { throttle } from "lodash";

//外部方法
import { handleMenuSelect } from "../mixin/menu.js";
import { menuState } from "@/store/modules/menu.js";
//组件
import hcLayoutHeaderAsideMenuItem from "../components/menu-item/index.vue";
import hcLayoutHeaderAsideMenuSub from "../components/menu-sub/index.vue";

const route = useRoute(),
  pageRef = ref(null),
  contentRef = ref(null),
  scrollRef = ref(null);

var isScroll = ref(false),
  active = ref(""),
  currentTranslateX = ref(0),
  scrollWidth = 0,
  contentWidth = 0,
  throttledCheckScroll = null;
  
watch(
  () => route.matched[route.matched.length - 1]?.path,
  (path) => {
    active.value = path || ''
  },
  { immediate: true }
)

const scroll = (direction) => {
  if (direction === "left") {
    // 向右滚动
    currentTranslateX.value = 0;
  } else {
    // 向左滚动
    if (contentWidth * 2 - currentTranslateX.value <= scrollWidth) {
      currentTranslateX.value -= contentWidth;
    } else {
      currentTranslateX.value = contentWidth - scrollWidth;
    }
  }
},
  checkScroll = async () => {
    let contentWidthR = contentRef.value.clientWidth;
    let scrollWidthR = scrollRef.value.clientWidth;

    if (isScroll.value) {
      // 页面依旧允许滚动的情况，需要更新width
      if (contentWidth - scrollWidth === currentTranslateX.value) {
        // currentTranslateX 也需要相应变化【在右端到头的情况时】
        currentTranslateX.value = contentWidthR - scrollWidthR;
        // 快速的滑动依旧存在判断和计算时对应的contentWidth变成正数，所以需要限制一下
        if (currentTranslateX.value > 0) {
          currentTranslateX.value = 0;
        }
      }
      // 更新元素数据
      contentWidth = contentWidthR;
      scrollWidth = scrollWidthR;
      // 判断何时滚动消失: 当scroll > content
      if (contentWidthR > scrollWidthR) {
        isScroll.value = false;
      }
    }

    // 判断何时滚动出现: 当scroll < content
    if (!isScroll.value && contentWidthR < scrollWidthR) {
      isScroll.value = true;
      // 注意，当isScroll变为true，对应的元素盒子大小会发生变化
      await nextTick();
      contentWidthR = contentRef.value.clientWidth;
      scrollWidthR = scrollRef.value.clientWidth;
      contentWidth = contentWidthR;
      scrollWidth = scrollWidthR;
      currentTranslateX.value = 0;
    }
  };

// 初始化判断
onMounted(() => {
  // 默认判断父元素和子元素的大小，以确定初始情况是否显示滚动
  checkScroll();
});

// 全局窗口变化监听，判断父元素和子元素的大小，从而控制isScroll的开关
throttledCheckScroll = throttle(checkScroll, 300);
window.addEventListener("resize", throttledCheckScroll);

onBeforeUnmount(() => {
  // 取消监听
  window.removeEventListener("resize", throttledCheckScroll);
});
</script>
