// composables/useSearch.js
import { computed, onMounted, onBeforeUnmount, nextTick } from "vue";
import hotkeys from "hotkeys-js";
import { searchState, searchStore } from "@/store/modules/search.js";

export function useSearch(panelSearch) {

  // 计算属性
  const searchActive = computed(() => searchState.active);
  const searchHotkey = computed(() => searchState.hotkey);

  // 方法
  const handleSearchClick = async () => {
    searchStore.toggle();
    if (searchActive.value) {
      await nextTick();
      if (panelSearch.value) {
        panelSearch.value.focus();
      }
    }
  };

  const searchPanelOpen = async () => {
    if (!searchActive.value) {
      searchStore.set(true);
      await nextTick();
      if (panelSearch.value) {
        panelSearch.value.focus();
      }
    }
  };

  const searchPanelClose = () => {
    if (searchActive.value) {
      searchStore.set(false);
    }
  };

  // 生命周期
  onMounted(() => {
    // 绑定搜索功能快捷键 [ 打开 ]
    hotkeys(searchHotkey.value.open, (event) => {
      event.preventDefault();
      searchPanelOpen();
    });

    // 绑定搜索功能快捷键 [ 关闭 ]
    hotkeys(searchHotkey.value.close, (event) => {
      event.preventDefault();
      searchPanelClose();
    });
  });

  onBeforeUnmount(() => {
    hotkeys.unbind(searchHotkey.value.open);
    hotkeys.unbind(searchHotkey.value.close);
  });

  // 返回需要在组件中使用的属性和方法
  return {
    searchActive,
    handleSearchClick,
    searchPanelClose,
  };
}