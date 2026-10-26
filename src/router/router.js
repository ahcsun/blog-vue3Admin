
//静态功能页面路由
import laboratory from './modules/static_laboratory';
import example from './modules/static_example';

//默认路由
export const constantRoutes = [
  {
    path: "/login",
    name: "login",
    meta: {
      title: "登录",
    },
    component: () => import("@/views/system/login/index02.vue"),
  },
];

//错误页面路由
export const errorRoutes = [
  {
    path: "/:catchAll(.*)",
    component: () => import("@/views/system/error/404/index.vue"),
    // name: "404",
    hidden: true,
    meta: {
      title: "404未找到",
    },
    beforeEnter: (to) => {
      // 拦截处理特殊业务场景
      // 如果, 重定向路由包含__双下划线, 为临时添加路由
      if (/__.*/.test(to.redirectedFrom)) {
        return to.redirectedFrom.replace(/__.*/, "");
      }
    },
  },
];

// 模块路由(基于主入口布局页面)
export const moduleRoutes = [
  {
    path: "/",
    component: () => import("@/layout/index.js"),
    redirect: {
      name: "index",
    },
    meta: {
      title: "主入口布局",
    },
    children: [
      {
        path: "/index",
        component: () => import("@/views/system/index/index.vue"),
        name: "index",
        meta: {
          title: "首页",
        },
      },
      {
        path: "/monitor",
        name: "monitor",
        meta: {
          title: "系统监控",
          auth: true,
        },
        component: () => import("@/views/system/monitor/index.vue"),
      },
      {
        path: "/log",
        name: "log",
        meta: {
          title: "系统日志",
          auth: true,
        },
        component: () => import("@/views/system/log/index.vue"),
      },
      {
        path: "/backup",
        name: "backup",
        meta: {
          title: "系统备份",
          auth: true,
        },
        component: () => import("@/views/system/backup/index.vue"),
      },
      {
        path: "/setting",
        name: "setting",
        meta: {
          title: "系统设置",
          auth: true,
        },
        component: () => import("@/views/system/setting/index.vue"),
      },
      // 刷新页面 必须保留
      {
        path: "/refresh",
        name: "refresh",
        hidden: true,
        component: () => import("@/views/system/refresh/index.js"),
      },
      // 页面重定向 必须保留
      {
        path: "/redirect/:route*",
        name: "redirect",
        hidden: true,
        component:() => import("@/views/system/redirect/index.js"),
      },
    ],
  },
  laboratory,
  example
];

//导出需要显示菜单的
export const frameInRoutes = moduleRoutes;

//重新组织后导出
export default [...moduleRoutes, ...constantRoutes, ...errorRoutes];
