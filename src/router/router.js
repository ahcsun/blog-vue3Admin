import blogRouter from './modules/blog.js'

//默认路由
export const constantRoutes = [{
    path: "/login",
    name: "login",
    meta: {
        title: '登录'
    },
    component: () => import("@/views/system/login/index.vue")
}];

//错误页面路由
export const errorRoutes = [{
    path: '/:catchAll(.*)',
    component: () => import('@/views/system/error/404/index.vue'),
    name: '404',
    meta: {
        title: '404未找到'
    },
    beforeEnter: (to) => {
        // 拦截处理特殊业务场景
        // 如果, 重定向路由包含__双下划线, 为临时添加路由
        if (/__.*/.test(to.redirectedFrom)) {
            return to.redirectedFrom.replace(/__.*/, "");
        }
    },
}]

// 模块路由(基于主入口布局页面)
export const moduleRoutes = [{
    path: '/',
    name: 'static',
    component: () => import('@/layout/index.js'),
    redirect: {
        name: 'index'
    },
    meta: {
        title: '主入口布局'
    },
    children: [{
            path: '/index',
            component: () => import('@/views/modules/index.vue'),
            name: 'index',
            meta: {
                title: '首页',
                isTab: true
            }
        },
        ...blogRouter
    ]
}]

//重新组织后导出
export default [
    ...errorRoutes,
    ...moduleRoutes,
    ...constantRoutes
]