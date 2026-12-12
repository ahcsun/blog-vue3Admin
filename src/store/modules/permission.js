import { readonly, reactive, h, ref } from "vue";

import { isURL } from "@/libs/validate";

import util from "@/libs/util.js";
import { sysMenuService } from "@/API/system.js";
import { userState } from "./user";

import HcContainer from "@/components/hc-container/index.vue";

const roleModules = import.meta.glob("../../views/modules/*/*/*.vue");

//错误页面路由，必须添加到动态生成路由中，不然会提前捕获
// import { errorRoutes } from "@/router/router.js";
//自定义路由
import customRouter from "@/router/modules/index.js";

// 创建默认的相应数据
const state = reactive({
  // 当前菜单角色
  roles: [],
  // 动态添加路由
  addRoutes: [],
  //移除重复路由
  removeHandleArr: [],
  // 动态管理token
  cancelTokenArr: [],
});

export const permissionState = readonly(state);


/**
 * 处理并获取动态路由
 * @param {*} menuRouter //只有root根json数据和root.chidren下的所有children中的子json构成真实路由，其他只做menu层级展示。避免vue-router生成时不必要的父子路由层级嵌套
 */
export async function generateRoutes(menuRouter) {
  return new Promise((resolve, reject) => {
    // 数据校验
    if (!Array.isArray(menuRouter)) {
      return reject(new Error("动态添加路由必须是一个数组"));
    }

    if (!menuRouter.length) {
      return reject(new Error("动态添加路由不能为空"));
    }
    createMenuRoutesByRoot(menuRouter)
      .then((routes) => {
        const asyncRouter = [
          ...routes.map((route) => {
            return {
              name: route.name,
              path: route.path,
              meta: {
                ...route.meta,
              },
              redirect: route.redirect,
              component: route.component,
              children: [
                ...(route.children || []),
                ...(customRouter[route.name] || []),
              ],
            };
          }),
          // ...errorRoutes,
        ];
        resolve(asyncRouter);
      })
      .catch((error) => {
        reject(new Error(`路由生成失败: ${error.message}`));
      });
  });
}

/**
 * 添加路由
 * @param {*} router
 * @param {*} accessRoutes
 */
export async function addAsyncRoute(router, accessRoutes) {
  // 参数校验
  if (!Array.isArray(accessRoutes)) {
    throw new Error("允许通过的路由必须是数组格式");
  }
  if (accessRoutes.length === 0) {
    throw new Error("允许通过的路由不能为空");
  }
  // 更新状态
  state.addRoutes = accessRoutes;
  // 添加路由并收集移除函数
  const removeFunctions = accessRoutes.map((route) => router.addRoute(route));
  // 设置移除处理
  setRemoveHandle(removeFunctions);
}

/**
 * 构建根节点路由并组装子路由 - 迭代版本
 * @param {Array} menuList 菜单列表
 * @returns {Promise<Array>} 路由配置数组
 */
async function createMenuRoutesByRoot(menuList) {
  const routes = [];
  const queue = [...menuList]; // 使用队列替代递归
  
  while (queue.length > 0) {
    const menuItem = queue.shift();
    
    // 处理没有URL但有子节点的菜单项
    if (menuItem.url === null && menuItem.children?.length) {
      queue.unshift(...menuItem.children); // 将子节点添加到队列前面
      continue;
    }
    
    // 处理有子节点的菜单项（父节点）
    if (menuItem.children?.length) {
      const route = createParentRoute(menuItem);
      route.children = await fnAddDynamicMenuRoutes(menuItem.children, route.path);
      routes.push(route);
    }
  }
  
  return routes;
}

/**
 * 创建父级路由配置
 * @param {Object} menuItem 菜单项
 * @returns {Object} 路由配置
 */
function createParentRoute(menuItem) {
  const firstUrl = getFirstUrlByChildren(menuItem.children[0]);
  
  return {
    name: util.transformPath(menuItem.url),
    path: menuItem.url,
    redirect: {
      name: isURL(firstUrl) ? `${menuItem.url}/${util.getDomainName(firstUrl)}` : `${util.transformPath(firstUrl ? menuItem.url + firstUrl : firstUrl)}`,
    },
    component: () => import("@/layout/index.js"),
    meta: {
      menuId: menuItem.id,
      title: menuItem.name,
    },
    children: []
  };
}

/**
 * 获取第一个有效URL - 迭代版本
 * @param {Object} menuNode 菜单节点
 * @returns {string} URL
 */
function getFirstUrlByChildren(menuNode) {
  let currentNode = menuNode;
  
  // 使用循环替代递归
  while (currentNode?.children?.length > 0) {
    currentNode = currentNode.children[0];
  }
  
  return currentNode?.url;
}

/**
 * 生成动态(菜单)路由 - 迭代版本
 * @param {Array} menuList 菜单列表
 * @param {string} rootPath 根路径
 * @returns {Promise<Array>} 路由配置数组
 */
async function fnAddDynamicMenuRoutes(menuList = [], rootPath = '') {
  const routes = [];
  const queue = [...menuList]; // 使用队列存储待处理节点
  
  while (queue.length > 0) {
    const menuItem = queue.shift();
    
    // 如果是父节点，将其子节点加入队列
    if (menuItem.children?.length) {
      queue.unshift(...menuItem.children);
      continue;
    }
    
    // 处理叶子节点（没有子节点的节点）
    const route = await createLeafRoute(menuItem, rootPath);
    if (route) {
      routes.push(route);
    }
  }
  
  return routes;
}

/**
 * 创建叶子节点路由配置
 * @param {Object} menuItem 菜单项
 * @param {string} rootPath 根路径
 * @returns {Promise<Object>} 路由配置
 */
async function createLeafRoute(menuItem, rootPath) {
  // 处理URL中的模板变量
  const processedUrl = processUrlTemplate(menuItem.url || "");
  
  const route = {
    name: "",
    path: "",
    component: null,
    meta: {
      menuId: menuItem.id,
      title: menuItem.name,
      cache: menuItem.cache,
      isIframe: false,
    },
  };
  
  if (isURL(processedUrl)) {
    // iframe路由处理
    route.path = `${rootPath}/${util.getDomainName(processedUrl)}`;
    route.name = util.transformPath(route.path);
    route.meta.isIframe = true;
    route.component = getIframeComponent(processedUrl);
  } else {
    // Vue组件路由处理
    route.path = processedUrl ? rootPath + processedUrl : `/404`;
    route.name = util.transformPath(processedUrl ? route.path : processedUrl);
    
    try {
      route.component = await dynamicImport(route.path);
    } catch (error) {
      console.warn(`Component not found for path: ${route.path}/index.vue`);
      return null; // 组件不存在时返回null
    }
  }
  
  return route;
}

/**
 * 处理URL模板变量
 * @param {string} url 原始URL
 * @returns {string} 处理后的URL
 */
function processUrlTemplate(url) {
  return url.replace(/{{([^}]+)}}/g, (match, variable) => {
    const varPath = variable.trim().split(".");
    let result = window;
    
    // 使用安全的变量访问
    for (const key of varPath) {
      if (result && typeof result === "object" && key in result) {
        result = result[key];
      } else {
        return match; // 变量不存在时返回原字符串
      }
    }
    
    return result !== window ? result : match;
  });
}

/**
 * 动态导入组件 - 优化版本
 * @param {string} componentUrl 组件路径
 * @returns {Promise} 组件模块
 */
function dynamicImport(componentUrl) {
  if (!componentUrl) return null;
  
  // 使用Map缓存查找结果，提高性能
  const matchKey = Object.keys(roleModules).find(key => key.replace("../../views/modules", "") === `${componentUrl}/index.vue`);
  
  if (!matchKey) {
    throw new Error(`Component not found: ${componentUrl}`);
  }
  
  return roleModules[matchKey];
}

/**
 *
 *
 * @export
 * @param {*} route
 * @param {*} [pageRoutes=[]]
 * @return {*}
 */
export function fnCurrentRouteIsPageRoute(route, pageRoutes = []) {
  var temp = [];
  for (var i = 0; i < pageRoutes.length; i++) {
    if (route.path === pageRoutes[i].path) {
      return true;
    }
    if (pageRoutes[i].children && pageRoutes[i].children.length >= 1) {
      temp = temp.concat(pageRoutes[i].children);
    }
  }
  return temp.length >= 1 ? fnCurrentRouteIsPageRoute(route, temp) : false;
}

//路由管理
export function setRemoveHandle(payload) {
  state.removeHandleArr = payload;
}

export function removeRouter() {
  permissionState.removeHandleArr.forEach((fn) => {
    fn();
  });
}

//token管理
export function pushToken(cancelToken) {
  state.cancelTokenArr.push(cancelToken);
}

export function clearToken() {
  state.cancelTokenArr.forEach((cancel) => {
    try {
      cancel("路由跳转取消请求");
    } catch (e) {
      // 忽略已经失效的 cancel 函数
      console.log("取消函数已失效");
    }
  });
  state.cancelTokenArr = [];
}

export async function handleKeepAlive(to) {
  if (!to.matched || to.matched.length <= 2) {
    return;
  }

  for (let i = 1; i < to.matched.length; i++) {
    const element = to.matched[i - 1];

    // 移除名为 "layout" 的路由记录
    if (element.name === "layout") {
      to.matched.splice(i, 1);
      // 重新处理修改后的数组
      return handleKeepAlive(to);
    }

    // 处理异步组件
    if (typeof element.components?.default === "function") {
      try {
        await element.components.default();
        // 组件加载后重新处理
        return handleKeepAlive(to);
      } catch (error) {
        console.warn("组件加载失败:", element, error);
        // 继续处理其他路由记录
        continue;
      }
    }
  }
}

//获取iframe组件
function getIframeComponent(URL) {
  return {
    setup(props) {
      const iframeRef = ref(null);
      const isBlank = ref(false);
      let isLoading = true;

      fetch(URL, { method: 'HEAD',mode: 'no-cors', // 避免CORS限制cache: 'no-cache'
      }).catch(error => {
          isBlank.value = true;
          isLoading = false;
      });
      
      const checkIframeContent = () => {
        if (!iframeRef.value) return;
        try {
          const iframeDoc = iframeRef.value.contentDocument || iframeRef.value.contentWindow.document;
          // 检测页面是否空白
          if (iframeDoc && iframeDoc.body) {
            const hasContent =
              iframeDoc.body.children.length > 0 ||
              iframeDoc.body.innerText.trim().length > 0 ||
              iframeDoc.body.innerHTML.trim().length > 100; // 简单的内容长度判断

            if (!hasContent) {
              isBlank.value = true;
            }
          }
        } catch (error) {
          // 跨域访问会报错，这时候也认为是空白/被阻止
          isBlank.value = true;
        }
        isLoading = false;
      };
      
      return ()=> h(
        HcContainer,
        {
          // 可以添加 hc-container 的 props（如果有）
          // fullscreen: true,
          // padding: false
        },
        {
          // 使用函数形式的插槽
          default: () => [
            isLoading && h('div', {
              style: {
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                color: 'rgb(115, 118, 122)',
                background: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000
              }
            }, 'loading...'),
            !isBlank.value ?
            h("iframe", {
              ref: iframeRef,
              style: {
                height: "100%",
                width: "100%",
                border: "1px solid #cfd7e5",
                boxSizing: "border-box",
                opacity: isLoading ? 0.5 : 1 // 加载中时半透明
              },
              src: URL,
              loading: "lazy",
              onLoad:  checkIframeContent,
              onError: ()=> { isBlank.value = true }
            }) : h(
            'div',
            {
              style: { textAlign: 'center' }
            },
            [
              h('p', { style: { marginBottom: '20px', color: '#e6a23c' } }, '检测到页面显示空白，或者可能是由于安全策略限制，或主机失效。建议在新窗口打开。'),
              h('button', {
                onClick: util.open.bind(null,URL),
                style: {
                  padding: '10px 20px',
                  background: '#409eff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }
              }, '在新窗口打开')
            ])
          ],
        }
      );
    },
  };
}

// ============================================================
// 路由权限配置与工具（统一维护在权限 store 底部）
// ============================================================
export const ROUTE_PERMISSIONS = {
  "/blog/home": "content:read",
  "/blog/article": "content:read",
  "/blog/category": "category:read",
  "/blog/comment": "content:read",
  "/blog/album": "content:read",
  "/blog/basic": "site:setting",
  "/blog/about": "site:setting",
  "/blog/footer": "site:setting",
  "/control/user": "user:read",
  "/control/role": "access:role-manage",
  "/control/permission": "access:permission-config",
  "/setting": "system:settings",
  "/log": "system:logs",
  "/monitor": "system:monitor",
};

export const requiredPermission = (path) => ROUTE_PERMISSIONS[path] || null;

// 菜单角色数据只由权限 store 负责加载
export async function loadMenuRoles() {
  const res = await sysMenuService.getMainRouter();
  const roles = res?.roles;

  if (!Array.isArray(roles) || !roles.length) {
    throw new Error("菜单权限必须是一个数组, 且长度不能为0");
  }

  state.roles = roles;
  return roles;
}

// 全局权限判断：视图统一使用
export const hasPermission = (permission) => !!permission && !!userState.info?.permissions?.includes(permission);

// 清空菜单角色
export const clearMenuRoles = () => {
  state.roles = [];
};

// 菜单过滤：保持 main_router_menu.json 的节点结构，不给叶子节点凭空加 children
export const filterMenuByPermission = (nodes, permissions = []) => {
  const result = [];
  for (const node of nodes || []) {
    const permission = requiredPermission(node.path);
    if (permission && !permissions.includes(permission)) continue;

    const next = { ...node };
    if (node.children?.length) {
      const children = filterMenuByPermission(node.children, permissions);
      // 分类节点没有可用子菜单时整体隐藏，避免渲染空的可展开节点
      if (!children.length) continue;
      next.children = children;
    } else {
      delete next.children;
    }

    if (next.path || next.children?.length) {
      result.push(next);
    }
  }
  return result;
};
