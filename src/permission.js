import router from './router';
// 权限仓库
import {
    clearToken, generateRoutes, addAsyncRoute, fnCurrentRouteIsPageRoute,
    loadMenuRoles, permissionState, filterMenuByPermission,
} from '@/store/modules/permission';
// 用户仓库
import { userState, userStore } from '@/store/modules/user';
import { sysAccountService } from '@/API/system.js';
// 菜单仓库
import { menuStore } from '@/store/modules/menu';
// 页面仓库
import { pageStore } from "@/store/modules/page";
// 搜索仓库
import { searchStore } from '@/store/modules/search';
// 进度条
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';
// 工具方法
import util from '@/libs/util.js';
// 登录提示（CSRF Cookie 是现成的可读标记，不新增登录标记）
import { hasAdminSessionHint } from '@/libs/auth.js';
// 常量页面路由（当前只有登录页）
import { constantRoutes } from '@/router/router.js';
//主框架路由
import { frameInRoutes } from '@/router/router.js';

// NProgress 配置
NProgress.configure({ showSpinner: true });
/**
 * 路由拦截
 * 权限验证
 */
router.beforeEach(async (to, from) => {
    // 开始进度条
    NProgress.start();

    // 使用可读的 CSRF Cookie 判断是否进入登录初始化流程
    const hasToken = hasAdminSessionHint();

    if (hasToken) {
        // 已登录用户访问登录页时回首页
        if (to.path === '/login') {
            return {
                path: '/'
            };
        }

        // 判断是否已经获取菜单角色
        const hasRoles = permissionState.roles && permissionState.roles.length;
        if (!hasRoles) {
            try {
                // 获取菜单角色并保存到全局状态
                const roles = await loadMenuRoles();
                // 根据角色生成可访问路由
                const accessedRoutes = await generateRoutes(roles);
                // 动态注册可访问路由
                await addAsyncRoute(router, accessedRoutes);

                // 性能优化：提前比较路由 id 和路由属性
                const dynamicMenuRoutes = util.flattenTree(accessedRoutes) || [];
                const routeNameDict = menuStore.menuToRouteDict(permissionState.roles, dynamicMenuRoutes, 'name');
                const routePathDict = menuStore.menuToRouteDict(permissionState.roles, dynamicMenuRoutes, 'path');
                const routeMenuData = menuStore.menuToMenu(permissionState.roles, routeNameDict, routePathDict);

                // 菜单初始化时取一次用户信息，保证权限过滤有数据
                userStore.set((await sysAccountService.getInfo()).data || {});

                // 根据用户权限过滤菜单，菜单和搜索使用同一份结果
                const filteredMenu = filterMenuByPermission(routeMenuData, userState.info?.permissions || []);

                // 添加基于动态生成路由的搜索数据
                searchStore.init(filteredMenu);
                // 添加基于动态生成路由的菜单数据
                menuStore.headerSet(filteredMenu);

                // 路由处理：保存候选路由数据池
                await pageStore.init([...accessedRoutes, ...frameInRoutes]);
                // 从上次退出状态恢复多页数据
                pageStore.openedLoad();

                // 确保动态路由添加完成后再跳转
                const redirect = decodeURIComponent(from.query.redirect || to.path);
                // 使用 replace，避免留下历史记录
                if (to.path === redirect) {
                    return { ...to, replace: true };
                }
                return { path: redirect };
            } catch (error) {
                console.error(`%c${error.message}`, 'color: red;');
                // 清理登录态并回登录页
                await userStore.logout();
                return `/login?redirect=${to.path}`;
            }
        }
    } else if (!fnCurrentRouteIsPageRoute(to, constantRoutes)) {
        // 未登录只能访问常量页面路由（当前仅登录页）
        return {
            name: 'login',
            query: {
                redirect: to.fullPath
            }
        };
    }
});

router.afterEach(to => {
    // 清理取消请求的 token
    clearToken();
    // 结束进度条
    NProgress.done();
    // 多页控制 打开新的页面
    pageStore.open(to);
    // 关闭搜索面板
    searchStore.set(false);
    // 设置页面标题
    util.title(to.meta.title);
})

router.onError((error) => {
    const pattern = /Loading chunk (\d)+ failed/g;
    const isChunkLoadFailed = error.message.match(pattern);
    if (isChunkLoadFailed) {
        location.reload();
    }
})