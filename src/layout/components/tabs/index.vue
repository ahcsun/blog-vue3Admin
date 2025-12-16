<template>
  <div class="hc-multiple-page-control-group">
    <div class="hc-multiple-page-control-content">
      <div class="hc-multiple-page-control-content-inner">
        <hc-contextmenu
          v-model:visible="contextmenuFlag"
          :x="contentmenuX"
          :y="contentmenuY"
        >
          <hc-contextmenu-list
            :menulist="
              tagName === '/index' ? contextmenuListIndex : contextmenuList
            "
            @rowClick="contextmenuClick"
          />
        </hc-contextmenu>
        <el-tabs
          class="hc-multiple-page-control"
          :model-value="pageState.current"
          type="card"
          @tab-click="handleClick"
          @tab-remove="handleTabRemove"
          @contextmenu="handleContextmenu"
        >
          <el-tab-pane
            v-for="page in pageState.opened"
            :key="page.fullPath"
            :label="page.meta.title || $t('layoutTab.noName')"
            :name="page.fullPath"
            :closable="isTabClosable(page)"
          />
        </el-tabs>
      </div>
    </div>
    <div class="hc-multiple-page-control-btn">
      <el-dropdown
        size="large"
        split-button
        @click="pageStore.closeAll"
        placement="bottom-end"
        @command="(command) => handleControlItemClick(command)"
      >
        <hc-icon name="times-circle" />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="left">
              <hc-icon name="arrow-left" class="hc-mr-10" />
              关闭左侧
            </el-dropdown-item>
            <el-dropdown-item command="right">
              <hc-icon name="arrow-right" class="hc-mr-10" />
              关闭右侧
            </el-dropdown-item>
            <el-dropdown-item command="all">
              <hc-icon name="times-circle" class="hc-mr-10" />
              全部关闭
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "@vue/reactivity";
import { defineAsyncComponent } from "@vue/runtime-core";
import { pageState, pageStore } from "@/store/modules/page.js";
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 异步导入组件
const HcContextmenu = defineAsyncComponent(()=> import("../contextmenu/index.vue"))
const HcContextmenuList = defineAsyncComponent(()=> import("../contextmenu/components/contentmenuList/index.vue"))

var contextmenuFlag = ref(false),
  contentmenuX = ref(0),
  contentmenuY = ref(0),
  contextmenuListIndex = reactive([
    { icon: "times-circle", title: "关闭全部", value: "all" },
  ]),
  contextmenuList = reactive([
    { icon: "refresh", title: "刷新", value: "refresh" },
    { icon: "arrow-left", title: "关闭左侧", value: "left" },
    { icon: "arrow-right", title: "关闭右侧", value: "right" },
    { icon: "times-circle", title: "关闭全部", value: "all" },
  ]),
  tagName = ref("/index");

/**
 * @description 右键菜单的 row-click 事件
 * @param {String} command 事件类型
 */
const contextmenuClick = (command) => {
    handleControlItemClick(command, this.tagName);
  },
  /**
   * @description 接收点击 tab 标签的事件
   * @param {object} tab 标签
   * @param {object} event 事件
   */
  handleClick = (tab, event) => {
    // 找到点击的页面在 tag 列表里是哪个
    const page = pageState.opened.find((page) => page.fullPath === tab.paneName);
    if (page) {
      const { name, params, query } = page;
      router.push({ name, params, query });
    }
  },
  /**
   * @description 右键菜单功能点击
   * @param {Object} event 事件
   */
  handleContextmenu = (event) => {
    let target = event.target;
    // fix https://github.com/d2-projects/d2-admin/issues/54
    let flag = false;
    if (target.className.indexOf("el-tabs__item") > -1) flag = true;
    else if (target.parentNode.className.indexOf("el-tabs__item") > -1) {
      target = target.parentNode;
      flag = true;
    }
    if (flag) {
      event.preventDefault();
      event.stopPropagation();
      contentmenuX = event.clientX;
      contentmenuY = event.clientY;
      tagName = target.getAttribute("aria-controls").slice(5);
      contextmenuFlag = true;
    }
  },
  /**
   * @description 计算某个标签页是否可关闭
   * @param {Object} page 其中一个标签页
   */
  isTabClosable = (page) => {
    return page.name !== "index";
  },
  handleTabRemove = (tagName) => {
     pageStore.close(tagName)
  },
  /**
   * @description 接收点击关闭控制上选项的事件
   * @param {String} command 事件类型
   * @param {String} tagName tab 名称
   */
  handleControlItemClick = (command, tagName = null) => {
    if (tagName) contextmenuFlag.value = false;
    const params = { pageSelect: tagName };
    switch (command) {
      case "refresh":
        // this.$router.push({ name: "refresh" });
        break;
      case "left":
        pageStore.closeDirection(params,'left');
        break;
      case "right":
        pageStore.closeDirection(params,'right');
        break;
      case "all":
        pageStore.closeAll();
        break;
      default:
        ElMessage.error("无效的操作");
        break;
    }
  };
</script>
