<template>
  <div :element-loading-text="$t('loading')" class="hc-layout-header-aside-group" :style="styleLayoutMainGroup" :class="{ grayMode: grayState.active }">
    <!-- 半透明遮罩 -->
    <div class="hc-layout-header-aside-mask"></div>
    <!-- 主体内容 -->
    <div class="hc-layout-header-aside-content">
      <!-- 顶栏 -->
      <header class="hc-theme-header"  :style="{ opacity: searchActive ? 0.5 : 1 }">
        <!-- 左侧-->
        <router-link to="/index" class="logo-group" :style="{ width: menuState.asideCollapse ? asideWidtd2ollapse : asideWidth,}">
          <img v-if="menuState.asideCollapse" :src="`${$baseUrl}image/theme/${themeActiveSetting.name}/logo/icon-only.png`" />
          <img v-else :src="`${$baseUrl}image/theme/${themeActiveSetting.name}/logo/all.png`" />
        </router-link>
        <div class="toggle-aside-btn" @click="menuStore.asideCollapseToggle">
          <hc-icon name="bars" />
        </div>
        <!-- 菜单 -->
        <hc-menu-header/>
        <!-- 右侧 -->
        <div class="hc-header-right">
          <hc-header-search @click="handleSearchClick"/>
          <hc-header-monitor />
          <hc-header-backup />
          <hc-header-log />
          <hc-header-setting />
          <hc-header-theme />
          <hc-header-user />
        </div>
      </header>
      <!-- 下面主体 -->
      <section class="hc-theme-container">
        <!--侧边栏 -->
        <aside ref="aside" class="hc-theme-container-aside" :style="{ width: menuState.asideCollapse ? asideWidtd2ollapse : asideWidth, opacity: searchActive ? 0.5 : 1}">
          <hc-menu-side />
        </aside>
        <!-- 主体 -->
        <main class="hc-theme-container-main">
          <!-- 搜索 -->
          <transition name="fade-scale">
            <div v-if="searchActive" class="hc-theme-container-main-layer flex-def">
              <hc-panel-search ref="panelSearch" @close="searchPanelClose"/>
            </div>
          </transition>
          <!-- 内容 -->
          <transition name="fade-scale">
            <div v-if="!searchActive" class="hc-theme-container-main-layer flex-def dir-top">
              <!-- tab -->
              <div class="hc-theme-container-main-header">
                <hc-tabs />
              </div>
              <!-- 页面 -->
              <div class="hc-theme-container-main-body">
                <router-view v-slot="{ Component, route }">
                  <transition :name="tranState.active ? 'fade-transverse' : ''">
                    <keep-alive :include="keepAlive">
                      <component :is="Component" :key="route.fullPath" />
                    </keep-alive>
                  </transition>
                </router-view>
              </div>
            </div>
          </transition>
        </main>
      </section>
    </div>
  </div>
</template>

<script setup>
// vue
import { computed, ref } from "vue";
// component
import hcMenuHeader from "./components/menu-header/index.vue";
import hcMenuSide from "./components/menu-side/index.vue";
import hcHeaderTheme from "./components/header-theme/index.vue";
import hcHeaderUser from "./components/header-user/index.vue";
import hcHeaderSearch from './components/header-search/index.vue'
import hcHeaderMonitor from './components/header-monitor/index.vue';
import hcHeaderBackup from './components/header-backup/index.vue';
import hcHeaderLog from './components/header-log/index.vue';
import hcHeaderSetting from './components/header-setting/index.vue';
import hcTabs from "./components/tabs/index.vue";
import hcPanelSearch from './components/panel-search/index.vue';
// store
import { menuState, menuStore } from "@/store/modules/menu.js";
import { pageState } from "@/store/modules/page.js";
import { themeStore } from "@/store/modules/theme.js";
import { grayState } from "@/store/modules/gray.js";
import { tranState } from "@/store/modules/transtion.js";
import { userStore } from "@/store/modules/user.js";
//service
import { sysAccountService } from "@/API/system.js";
// mixins
import { useSearch } from './mixins/search.js'

const panelSearch = ref(null);

const { searchActive, handleSearchClick, searchPanelClose } = useSearch(panelSearch);

// 加载状态
var asideWidth = "200px", // [侧边栏宽度] 正常状态
    asideWidtd2ollapse = "65px"; // [侧边栏宽度] 折叠状态

const keepAlive = computed(() => pageState.keepAlive),
      //皮肤激活设置
      themeActiveSetting = computed(() => themeStore.activeSetting()),
      /**
       * @description 最外层容器的背景图片样式
       */
      styleLayoutMainGroup = computed(() => {
        return {
          ...(themeActiveSetting.value.backgroundImage ? { backgroundImage: `url('${import.meta.env.BASE_URL}${themeActiveSetting.value.backgroundImage }')`,} : {}),
        };
      });

const getUserInfo = async () => {
        const resp = await sysAccountService.getInfo();
        if (resp?.data) userStore.set(resp.data);
      };

getUserInfo();
</script>

<style lang="scss">
// 注册主题
@import "@/assets/style/theme/register.scss";
</style>
