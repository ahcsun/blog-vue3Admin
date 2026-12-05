import { reactive, readonly } from "vue";
import { ElMessageBox, ElMessage } from "element-plus";

import util from "@/libs/util.js";
import { removeRouter } from "./permission";
import { sysMenuService, sysAccountService } from "@/API/system.js";
import router from "@/router";

import { themeStore } from "./theme.js";
import { grayStore } from "./gray.js";
import { menuStore } from "./menu.js";
import { transtionStore } from "./transtion.js";

const state = reactive({
  //权限菜单数据
  roles: [],
  //用户信息
  info: {},
});

export const userState = readonly(state);

/**
 *
 * 获取菜单权限数据
 * @return {Object}
 */
function getPermission() {
  return new Promise((resolve, reject) => {
    sysMenuService.getMainRouter().then((res) => {
        const { roles } = res;
        if (Array.isArray(roles) && !roles.length) {
          reject("菜单权限必须是一个数组, 且长度不能为0");
        }
        state.roles = roles;
        resolve(roles);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

/**
 * @description 登录
 * @param {Object} param context
 * @param {Object} param username {String} 用户账号
 * @param {Object} param password {String} 密码
 */
function login({ email = "", password = "", code = "" } = {}) {
  return new Promise((resolve, reject) => {
    // 开始请求登录接口
    sysAccountService.login({
        email,
        password,
        code,
      })
      .then(async res => {
        try {
          // 设置token
          util.db.set("token", res.data?.token);
          // 结束
          resolve(res);
        } catch (error) {
          console.log(error);
        }
      })
      .catch((err) => {
        console.log("err: ", err);
        reject(err);
      });
  });
}

/**
 * @description 注销用户并返回登录页面
 * @param {Object} context
 * @param {Object} payload confirm {Boolean} 是否需要确认
 */
function logout({ confirm = false } = {}) {
  /**
   * @description 注销
   */
  async function logout() {
    try {
      // await sysAccountService.logout();
      // 删除cookie
      util.db.remove("token");
      // 清空 vuex 用户信息
      set({});
      //  清空动态添加的路由
      removeRouter();
      // 清空权限数据
      clearRoles();
      // 跳转路由
      router.push({ name: "login" });
    } catch (error) {
      /* 忽略后端注销失败 */
      console.log(error);
    }
  }
  // 判断是否需要确认
  if (confirm) {
    grayStore.set(true);
    ElMessageBox.confirm("确定要注销当前用户吗", "注销用户", {
      type: "warning",
    })
      .then(() => {
        grayStore.set(false);
        logout();
      })
      .catch(() => {
        grayStore.set(false);
        ElMessage({ message: "取消注销操作" });
      });
  } else {
    logout();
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
 * @description 清空权限菜单数据
 */
function clearRoles() {
  // store 赋值
  state.roles = [];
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
  login,
  getPermission,
  logout,
  set,
};
