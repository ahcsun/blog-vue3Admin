import { readonly, reactive } from "vue";
import setting from "@/setting.js";

// 创建默认的相应数据
const state = reactive({
  // 搜索面板激活状态
  active: false,
  // 快捷键
  hotkey: {
    open: setting.hotkey.search.open,
    close: setting.hotkey.search.close,
  },
  // 所有可以搜索的页面
  pool: [],
});

export const searchState = readonly(state);

/**
 * @description 切换激活状态
 */
function toggle() {
  state.active = !state.active;
}
/**
 * @description 设置激活模式
 * @param {Boolean} active active
 */
function set(active) {
  state.active = active;
}
/**
 * @description 初始化
 * @param {Array} menu menu
 */
function init(menu) {
  const pool = [];
  const push = function (menu, titlePrefix = []) {
    menu.forEach((m) => {
      if (m.children) {
        push(m.children, [...titlePrefix, m.meta.title]);
      } else {
        pool.push({
          ...m,
          fullTitle: [...titlePrefix, m.meta.title].join(" / "),
        });
      }
    });
  };
  push(menu);
  state.pool = pool;
}

export const searchStore = {
  toggle,
  set,
  init,
};
