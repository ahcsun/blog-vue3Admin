import {
    readonly,
    reactive,
} from 'vue'

import {
    isURL
} from '@/libs/validate'

import {
    errorRoutes
} from '@/router/router.js'

const roleModules = import.meta.glob("../../views/modules/*/*/*.vue");


// 创建默认的相应数据
const state = reactive({
    // 动态添加路由
    addRoutes: [],
    removeHandleArr: []
})

export const permissionState = readonly(state);

/**
 *
 * 生成路由
 * @export 
 * @param {*} menuRouter
 * @return {*} 
 */
export async function generateRoutes(menuRouter) {
    return new Promise((resolve, reject) => {
        if (!Array.isArray(menuRouter)) {
            reject('动态添加路由必须是一个数组')
        }

        if (!menuRouter.length) {
            reject('动态添加路由不能为空')
        }
        fnAddDynamicMenuRoutes(menuRouter).then(routes => {
            const asyncRouter = [{
                    path: '/',
                    name: 'dynamic',
                    meta: {
                        title: '主入口布局'
                    },
                    component: () =>
                        import ('@/layout/index.js'),
                    children: routes
                },
                ...errorRoutes
            ]
            resolve(asyncRouter)
        }).catch(error => {
            reject(error)
        })
    })
}

/**
 * 生成动态(菜单)路由
 * @param {*} menuList 菜单列表
 * @param {*} routes 递归创建的动态(菜单)路由
 */
async function fnAddDynamicMenuRoutes(menuList = [], routes = []) {
    var temp = [];
    for (var i = 0; i < menuList.length; i++) {
        if (menuList[i].children && menuList[i].children.length >= 1) {
            temp = temp.concat(menuList[i].children)
            continue
        }
        // 组装路由
        var route = {
                path: '',
                component: null,
                name: '',
                meta: {
                    menuId: menuList[i].id,
                    title: menuList[i].name
                }
            }
            // TODO: 因为下面的 eval(s2) 导致暂时只能使用 window.SITE_CONFIG 全局变量。s2 的值中存在这段代码
            // eslint-disable-next-line
        let URL = (menuList[i].url || '').replace(/{{([^}}]+)?}}/g, (s1, s2) => eval(s2)) // URL支持{{ window.xxx }}占位符变量
        if (isURL(URL)) {
            route['path'] = route['name'] = `i-${menuList[i].id}`
            route['meta']['iframeURL'] = URL
            route['component'] = {
                render(h) {
                    return h('hc-container', {}, [
                        h('iframe', {
                            style: {
                                position: 'absolute',
                                top: '0px',
                                left: '0px',
                                height: '100%',
                                width: '100%'
                            },
                            attrs: {
                                src: URL,
                                frameborder: 0
                            }
                        })
                    ])
                }
            }
        } else {
            URL = URL.replace(/^\//, '').replace(/_/g, '-')
            route['path'] = route['name'] = URL.replace(/\//g, '-')
            route['component'] = dynamicImport(roleModules,`/${URL}.vue`)
        }
        routes.push(route)
    }
    if (temp.length >= 1) {
        return fnAddDynamicMenuRoutes(temp, routes)
    }
    return routes
}

/**
 *
 *
 * @param {*} dynamicViewsModules
 * @param {*} componentUrl
 * @return {*} 
 */
function dynamicImport(
    dynamicViewsModules,
    componentUrl
  ) {
    const matchKeys = Object.keys(dynamicViewsModules).filter(key => {
      return key.replace("../../views/modules", '') === componentUrl
    })
    return dynamicViewsModules[matchKeys[0]]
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
    var temp = []
    for (var i = 0; i < pageRoutes.length; i++) {
        if (route.path === pageRoutes[i].path) {
            return true
        }
        if (pageRoutes[i].children && pageRoutes[i].children.length >= 1) {
            temp = temp.concat(pageRoutes[i].children)
        }
    }
    return temp.length >= 1 ? fnCurrentRouteIsPageRoute(route, temp) : false
}

/**
 *
 *
 * @export
 * @param {*} router
 * @param {*} accessRoutes
 */
export async function addAsyncRoute(router, accessRoutes) {
    if (!Array.isArray(accessRoutes)) {
        throw Error('允许通过的路由必须是数组格式')
    }
    if (!accessRoutes.length) {
        removeToken()
        throw Error('允许通过的路由不能为空')
    }
    state.addRoutes = accessRoutes
    var removeArr = []
    accessRoutes.forEach((route) => {
        const removeRoute = router.addRoute(route)
        removeArr.push(removeRoute)
    })
    setRemoveHandle(removeArr)
}

export function removeRouter() {
    state.removeHandleArr.forEach(fn => { fn() })
}

export function setRemoveHandle(payload) {
    state.removeHandleArr = payload
}

export async function handleKeepAlive(to) {
    if (to.matched && to.matched.length > 2) {
        for (let i = 1; i < to.matched.length; i++) {
            const element = to.matched[i - 1]
            if (element.name === 'layout') {
                to.matched.splice(i, 1)
                await handleKeepAlive(to)
            }
            // 如果没有按需加载完成则等待加载
            if (typeof element.components.default === 'function') {
                await element.components.default()
                await handleKeepAlive(to)
            }
        }
    }
}