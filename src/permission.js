import router from './router'
// 权限仓库
import { clearToken, generateRoutes, addAsyncRoute, fnCurrentRouteIsPageRoute } from '@/store/modules/permission'
// 用户仓库
import { userState, userStore } from '@/store/modules/user'
// 菜单仓库
import { menuStore } from '@/store/modules/menu'
// 页面仓库
import { pageStore } from "@/store/modules/page"
// 搜索仓库
import { searchStore } from '@/store/modules/search'
// 进度条
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
// 工具方法
import util from '@/libs/util.js' // get token from cookie
// 默认路由
import { constantRoutes } from '@/router/router.js'
//主框架路由
import { frameInRoutes } from '@/router/router.js';

// NProgress Configuration
NProgress.configure({ showSpinner: true }) 

/**
 * 路由拦截
 * 权限验证
 */
router.beforeEach(async(to, from) => {
    // start progress bar
    NProgress.start()
    // determine whether the user has logged in
    const hasToken = util.cookies.getCookie('token')
    if (hasToken) {
        // if is logged in, redirect to the home page
        if (to.path === '/login') {
            return {
                path: '/'
            }
        } else {
            // determine whether the user has obtained his permission roles through roles
            const hasRoles = userState.roles && userState.roles.length;
            if (!hasRoles) {
                try {
                    // Get menu list, add and save global variables
                    const roles = await userStore.getPermission()
                    // generate accessible routes map based on roles
                    const accessedRoutes = await generateRoutes(roles)

                    // dynamically add accessible routes
                    await addAsyncRoute(router, accessedRoutes)

                    // Performance optimization Compare route ids and route attributes in advance
                    const dynamicMenuRoutes = util.flattenTree(accessedRoutes) || [],
                          routeNameDict = menuStore.menuToRouteDict(userState.roles, dynamicMenuRoutes,'name'),
                          routePathDict = menuStore.menuToRouteDict(userState.roles, dynamicMenuRoutes,'path'),
                          routeMenuData = menuStore.menuToMenu(userState.roles, routeNameDict, routePathDict)
                    
                    // Add menu data based on dynamically generated routes
                    menuStore.headerSet([...routeMenuData])

                    // Add search data based on the dynamically generated routes
                    searchStore.init([...routeMenuData])

                    // Routing processing, save candidate data pool
                    await pageStore.init([...accessedRoutes, ...frameInRoutes])
                    // Persistent data loads the multi-page list from the last exit
                    pageStore.openedLoad()

                    // hack method to ensure that addRoutes is complete
                    const redirect = decodeURIComponent(from.query.redirect || to.path)
                    // set the replace: true, so the navigation will not leave a history record
                    if (to.path === redirect) {
                        return {...to, replace: true }
                    } else {
                        return { path: redirect }
                    }

                } catch (error) {
                    console.error(`%c${error.message}`, 'color: red;'); 
                    // remove token and go to login page to re-login
                    await userStore.logout();
                    return `/login?redirect=${to.path}`
                }
            }
        }
        
    } else {
        if (!fnCurrentRouteIsPageRoute(to, constantRoutes)) {
            return {
                name: 'login',
                query: {
                    redirect: to.fullPath
                }
            }
        }
    }
})

router.afterEach(to => {
    //清除token
    clearToken();
    // finish progress bar
    NProgress.done();
    // 多页控制 打开新的页面
    pageStore.open(to);
    // 关闭搜索面板
    searchStore.set(false);
    // set page title
    util.title(to.meta.title);
})

router.onError((error) => {
    const pattern = /Loading chunk (\d)+ failed/g;
    const isChunkLoadFailed = error.message.match(pattern);
    if (isChunkLoadFailed) {
        location.reload();
    }
})