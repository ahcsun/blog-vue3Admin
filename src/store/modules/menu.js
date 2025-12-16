import { readonly, reactive, } from 'vue'
import util from '@/libs/util.js'
import setting from '@/setting.js'
import staticMenu from "@/menu/index.js"

// 创建默认的相应数据
const state = reactive({
    // 顶栏菜单
    header: [],
    // 侧栏菜单
    aside: [],
    // 侧边栏收缩
    asideCollapse: setting.menu.asideCollapse,
    // 侧边栏折叠动画
    asideTransition: setting.menu.asideTransition
})

export const menuState = readonly(state)

/**
 * 设置侧边栏展开或者收缩
 * @param {Boolean} collapse is collapse
 */
async function asideCollapseSet(collapse) {
    return new Promise(async resolve => {
        // store 赋值
        state.asideCollapse = collapse
            // 持久化
        util.db.set('menu-asideCollapse', state.asideCollapse)
            // end
        resolve()
    })
}
/**
 * 切换侧边栏展开和收缩
 */
async function asideCollapseToggle() {
    return new Promise(async resolve => {
        // store 赋值
        state.asideCollapse = !state.asideCollapse
            // 持久化
        util.db.set('menu-asideCollapse', state.asideCollapse)
            // end
        resolve()
    })
}
/**
 * 从持久化数据读取侧边栏展开或者收缩
 */
async function asideCollapseLoad() {
    return new Promise(async resolve => {
        // store 赋值
        state.asideCollapse = await util.db.get('menu-asideCollapse', 'boolean', setting.menu.asideCollapse)
            // end
        resolve()
    })
}

/**
 * 将后台传来的菜单数据整理成 [{ id: routeName }] 的键值对数组
 * @param {Array} menuArray 后台返回的菜单格式
 */
 function menuToRouteDict(menuArray, dynamicMenuRoutes, routePropName = 'name') {
    const dict = {}
    const step = menu => {
      var route = dynamicMenuRoutes.filter(item => item.meta.menuId === menu.id)[0]
      if (route) {
        Object.defineProperty(dict, menu.id, {
          value: route[routePropName]
        })
      }
      if (menu.children.length > 0) {
        menu.children.forEach(step)
      }
    }
    menuArray.forEach(step)
    return dict
}

/**
 * 删除无用的 children 字段以及精简数据
 * @param {Array} menuArray 后台返回的菜单格式
 * @param {Array} routeNameDict renrenMenuToRouteDict 生成的菜单名称和 id 的对照表
 */
function menuToMenu(menuArray, routeNameDict, routePathDict) {
    const transform = menu => ({
      ...menu.children.length > 0 ? {
        children: menu.children.map(e => transform(e))
      } : {},
      id: menu.id,
      pid: menu.pid,
      icon: menu.icon,
      meta: {
          title: menu.name,
      },
      ...(routeNameDict[menu.id] && { name: routeNameDict[menu.id] }),
      ...(routePathDict[menu.id] && { path: routePathDict[menu.id] })
    })
    return menuArray.map(e => transform(e))
}

/**
 * @description 设置顶栏菜单
 * @param {Array} menu menu setting
 */
function headerSet(menu) {
    // store 赋值
    state.header = [
        {   
            id: 'static_index_1',
            name: 'index',
            path: '/index',
            icon: 'home',
            meta: {
                title: '首页',
            }
        },
        ...menu,
        ...staticMenu,
    ];
}
/**
 * @description 设置侧边栏菜单
 * @param {Array} menu menu setting
 */
function asideSet(menu) {
    // store 赋值
    state.aside = menu;
}

export const menuStore = {
    asideCollapseSet,
    asideCollapseToggle,
    asideCollapseLoad,
    headerSet,
    asideSet,
    menuToMenu,
    menuToRouteDict,
}