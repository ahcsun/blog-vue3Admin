<template>
  <div
    :element-loading-text="$t('loading')"
    class="hc-layout-header-aside-group"
    :style="styleLayoutMainGroup"
    :class="{ grayMode: grayState.active }"
  >
    <!-- 半透明遮罩 -->
    <div class="hc-layout-header-aside-mask"></div>
    <!-- 主体内容 -->
    <div class="hc-layout-header-aside-content">
      <!-- 顶栏 -->
      <header class="hc-theme-header">
        <router-link
          to="/index"
          class="logo-group"
          :style="{
            width: menuState.asideCollapse ? asideWidtd2ollapse : asideWidth,
          }"
        >
          <img
            v-if="menuState.asideCollapse"
            :src="`${$baseUrl}image/theme/${themeActiveSetting.name}/logo/icon-only.png`"
          />
          <img
            v-else
            :src="`${$baseUrl}image/theme/${themeActiveSetting.name}/logo/all.png`"
          />
        </router-link>
        <div class="toggle-aside-btn" @click="asideCollapseToggle">
          <hc-icon name="bars" />
        </div>
        <hc-menu-header />
        <!-- 顶栏右侧 -->
        <div class="hc-header-right">
          <hc-header-theme />
          <hc-header-user />
        </div>
      </header>
      <!-- 下面 主体 -->
      <section class="hc-theme-container">
        <!-- 主体 侧边栏 -->
        <aside
          ref="aside"
          class="hc-theme-container-aside"
          :style="{
            width: menuState.asideCollapse ? asideWidtd2ollapse : asideWidth,
          }"
        >
          <hc-menu-side />
        </aside>
        <!-- 主体 -->
        <main class="hc-theme-container-main">
          <!-- 内容 -->
          <!-- <transition name="fade-scale"> -->
          <div class="hc-theme-container-main-layer">
            <!-- tab -->
            <div class="hc-theme-container-main-header">
              <hc-tabs />
            </div>
            <!-- 页面 -->
            <div class="hc-theme-container-main-body">
              <router-view v-slot="{ Component }">
                <transition :name="tranState.active && 'fade-transverse'">
                  <keep-alive :include="keepAlive">
                    <div class="container-component">
                      <component :is="Component" />
                    </div>
                  </keep-alive>
                </transition>
              </router-view>
            </div>
          </div>
          <!-- </transition> -->
        </main>
      </section>
    </div>
  </div>
</template>

<script setup>
// vue
import { computed, reactive } from "vue";

// card
import hcMenuSide from "./components/menu-side/index.vue";
import hcMenuHeader from "./components/menu-header/index.vue";
import hcTabs from "./components/tabs/index.vue";
import hcHeaderTheme from "./components/header-theme/index.vue";
import hcHeaderUser from "./components/header-user/index.vue";

// store
import { themeStore } from "@/store/modules/theme.js";
import { grayState } from "@/store/modules/gray.js";
import { menuState, asideCollapseToggle } from "@/store/modules/menu.js";
import { tranState } from "@/store/modules/transtion.js";
import { userStore } from "@/store/modules/user.js";

import { sysAccountService } from "@/API/system.js";

// 加载状态
var asideWidth = "200px", // [侧边栏宽度] 正常状态
  asideWidtd2ollapse = "65px"; // [侧边栏宽度] 折叠状态

const keepAlive = reactive([]),
  themeActiveSetting = computed(() => themeStore.activeSetting()),
  /**
   * @description 最外层容器的背景图片样式
   */
  styleLayoutMainGroup = computed(() => {
    return {
      ...(themeActiveSetting.value.backgroundImage
        ? {
            backgroundImage: `url('${import.meta.env.BASE_URL}${
              themeActiveSetting.value.backgroundImage
            }')`,
          }
        : {}),
    };
  }),
  getUserInfo = async () => {
    const resp = await sysAccountService.getInfo();
    if (resp) userStore.set(resp.data);
  };

getUserInfo();
</script>

<style lang="scss">
// 注册主题
@import "@/assets/style/theme/register.scss";
</style>
