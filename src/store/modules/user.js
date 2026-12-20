import { reactive, readonly } from "vue";
import { ElMessageBox, ElMessage } from "element-plus";

import { clearAdminAuthCookies } from "@/libs/auth.js";
import { removeRouter, clearMenuRoles } from "./permission";
import { sysAccountService } from "@/API/system.js";
import router from "@/router";

import { themeStore } from "./theme.js";
import { grayStore } from "./gray.js";
import { menuStore } from "./menu.js";
import { transtionStore } from "./transtion.js";

const state = reactive({
  //用户信息
  info: {},
});

export const userState = readonly(state);

/**
 * @description 注销用户并返回登录页面
 * @param {Object} payload confirm {Boolean} 是否需要确认
 * @param {Object} payload skipRequest {Boolean} 401 场景跳过注销请求，避免二次 401
 */
function logout({ confirm = false, skipRequest = false, redirect } = {}) {
  async function doLogout() {
    if (!skipRequest) {
      try {
        await sysAccountService.logout();
      } catch (error) {
        // 后端注销失败也要清理本地登录态
      }
    }
    // 清空 vuex 用户信息
    set({});
    clearAdminAuthCookies();
    // 清空动态添加的路由
    removeRouter();
    // 清空权限数据
    clearMenuRoles();
    // 跳转路由
    router.push({ name: "login", query: { redirect } });
  }
  // 判断是否需要确认
  if (confirm) {
    grayStore.set(true);
    ElMessageBox.confirm("确定要注销当前用户吗", "注销用户", {
      type: "warning",
    })
      .then(() => {
        grayStore.set(false);
        doLogout();
      })
      .catch(() => {
        grayStore.set(false);
        ElMessage({ message: "取消注销操作" });
      });
  } else {
    return doLogout();
  }
}

/**
 * @description 设置用户数据
 * @param {Object} context
 * @param {*} info info
 */
function set(info) {
  // store 赋值
  state.info = info;
}

/**
 * @description 用户登录后从持久化数据加载一系列的设置
 */
const load = async () => {
  // 加载主题
  await themeStore.load();
  // 加载页面过渡效果设置
  await transtionStore.load();
  // 持久化数据加载侧边栏配置
  await menuStore.asideCollapseLoad();
};

export const userStore = {
  load,
  logout,
  set,
};
