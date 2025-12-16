import { reactive, readonly } from 'vue';
import setting from '@/setting.js'
import util from '@/libs/util.js'
import { cloneDeep, uniq, get } from 'lodash'
import router from '@/router'

// 判定是否需要缓存
const isKeepAlive = data => get(data, 'meta.cache', false)

const state = reactive({
    // 可以在多页 tab 模式下显示的页面
    pool: [],
    // 当前显示的多页面列表
    opened: get(setting, 'page.opened', []),
    // 当前页面
    current: '',
    // 需要缓存的页面 name
    keepAlive: [],
    // 已经加载多页签面列表
    openedLoaded: false
})

export const pageState = readonly(state);

/**
     * @class opened
     * @description 新增一个 tag (打开一个页面)
     * @param {Object} context
     * @param {Object} payload new tag info
     */
function add ({ tag, params, query, fullPath }) {
    // 设置新的 tag 在新打开一个以前没打开过的页面时使用
    const newTag = tag
    newTag.params = params || newTag.params
    newTag.query = query || newTag.query
    newTag.fullPath = fullPath || newTag.fullPath
    // 添加进当前显示的页面数组
    state.opened.push(newTag)
    // 如果这个页面需要缓存 将其添加到缓存设置
    if (isKeepAlive(newTag)) keepAlivePush(tag.name)
    // 持久化
    opened2db()
}

/**
 * @description 打开一个新的页面
 * @param {Object} context
 * @param {Object} payload 从路由钩子的 to 对象上获取 { name, params, query, fullPath, meta } 路由信息
 */

function open({ name, params, query, fullPath }) {
    // 已经打开的页面
    const opened = state.opened
        // 判断此页面是否已经打开 并且记录位置
    let pageOpendIndex = 0
    const pageOpend = opened.find((page, index) => {
        const same = page.fullPath === fullPath
        pageOpendIndex = same ? index : pageOpendIndex
        return same
    })
    if (pageOpend) {
        // 页面以前打开过
        openedUpdate({
            index: pageOpendIndex,
            params,
            query,
            fullPath
        })
    } else {
        // 页面以前没有打开过
        const page = state.pool.find(t => t.name === name)
            // 如果这里没有找到 page 代表这个路由虽然在框架内 但是不参与标签页显示
        if (page) {
            add({
                tag: Object.assign({}, page),
                params,
                query,
                fullPath
            })
        }
    }
    // 如果这个页面需要缓存 将其添加到缓存设置
    // if (isKeepAlive({ meta })) keepAlivePush(name)
    // 设置当前的页面
    currentSet(fullPath)
}

/**
     * @description 确认已经加载多标签页数据
     * @param {Object} context
     */
function isLoaded () {
    if (state.openedLoaded) return Promise.resolve()
    return new Promise(resolve => {
      const timer = setInterval(() => {
        if (state.openedLoaded) resolve(clearInterval(timer))
      }, 10)
    })
}


/**
 * @class opened
 * @description 从持久化数据载入标签页列表
 * @param {Object} context
 */
async function openedLoad () {
    // store 赋值
    const value = await util.db.get('page-opened', 'json', '{}')
    // 在处理函数中进行数据优化 过滤掉现在已经失效的页签或者已经改变了信息的页签
    // 以 fullPath 字段为准
    // 如果页面过多的话可能需要优化算法
    // valid 有效列表 1, 1, 0, 1 => 有效, 有效, 失效, 有效
    const valid = []
    // 处理数据
    state.opened =  value
        .map(opened => {
        // 忽略首页
        if (opened.fullPath === '/index') {
            valid.push(1)
            return opened
        }
        // 尝试在所有的支持多标签页的页面里找到 name 匹配的页面
        const find = state.pool.find(item => item.name === opened.name)
        // 记录有效或无效信息
        valid.push(find ? 1 : 0)
        // 返回合并后的数据 新的覆盖旧的
        // 新的数据中一般不会携带 params 和 query, 所以旧的参数会留存
        return Object.assign({}, opened, find)
        })
        .filter((opened, index) => valid[index] === 1)
    // 标记已经加载多标签页数据 https://github.com/d2-projects/d2-admin/issues/201
    state.openedLoaded = true
    // 根据 opened 数据生成缓存设置
    keepAliveRefresh()
}

 /**
 * 将 opened 属性赋值并持久化 在这之前请先确保已经更新了 state.opened
 * @param {Object} context
 */
function opened2db () {
   // 设置数据
   util.db.set('page-opened', JSON.stringify(state.opened))
}

/**
 * @description 设置当前激活的页面 fullPath
 * @param {Object} state state
 * @param {String} fullPath new fullPath
 */
function currentSet(fullPath) {
    state.current = fullPath
}

/**
     * @class opened
     * @description 更新页面列表上的某一项
     * @param {Object} context
     * @param {Object} payload { index, params, query, fullPath } 路由信息
     */
function openedUpdate ({ index, params, query, fullPath }) {
    // 更新页面列表某一项
    const page = state.opened[index]
    page.params = params || page.params
    page.query = query || page.query
    page.fullPath = fullPath || page.fullPath
    state.opened.splice(index, 1, page)
    // 持久化
    opened2db()
 }

 /**
 * @class opened
 * @description 关闭一个 tag (关闭一个页面)
 * @param {Object} context
 * @param {Object} payload { tagName: 要关闭的标签名字 }
*/
async function close (tagName) {
    // 预定下个新页面
    let newPage = {}
    const isCurrent = state.current === tagName
    // 如果关闭的页面就是当前显示的页面
    if (isCurrent) {
      // 去找一个新的页面
      const len = state.opened.length
      for (let i = 0; i < len; i++) {
        if (state.opened[i].fullPath === tagName) {
          newPage = i < len - 1 ? state.opened[i + 1] : state.opened[i - 1]
          break
        }
      }
    }
    // 找到这个页面在已经打开的数据里是第几个
    const index = state.opened.findIndex(page => page.fullPath === tagName)
    if (index >= 0) {
      // 如果这个页面是缓存的页面 将其在缓存设置中删除
      keepAliveRemove(state.opened[index].name)
      // 更新数据 删除关闭的页面
      state.opened.splice(index, 1)
    }
    // 持久化
    await opened2db()
    // 决定最后停留的页面
    if (isCurrent) {
      const { name = 'index', params = {}, query = {} } = newPage
      const routerObj = { name, params, query }
      await router.push(routerObj)
    }
}

 /**
     * @class opened
     * @description 关闭当前标签左边的标签
     * @param {Object} context
     * @param {Object} payload { pageSelect: 当前选中的tagName }
     */
async function closeDirection ( { pageSelect } = {}, direction) {
    const pageAim = pageSelect || state.current
    let currentIndex = 0
    state.opened.forEach((page, index) => {
        if (page.fullPath === pageAim) currentIndex = index
    })
    if (currentIndex > 0) {
        // 删除打开的页面 并在缓存设置中删除
       (state.opened[currentIndex-1]['name'] !== 'index' || direction !== 'left') && (direction !== 'right' || currentIndex !== state.opened.length - 1) && closeHandle()
    } else {
        direction === 'right' && closeHandle()
    }

    function closeHandle() {
        for (let i = state.opened.length - 1; i >= 0; i--) {
            if (state.opened[i].name === 'index' || (direction === 'left' ? i >= currentIndex : direction === 'right' ? currentIndex >= i : null)) {
                continue
            }
            keepAliveRemove(state.opened[i].name)
            state.opened.splice(i, 1)
        }
    }
    // 持久化
    opened2db()
    // 设置当前的页面
    state.current = pageAim
    if (router.currentRoute.value.fullPath !== pageAim) await router.push(pageAim)
}

/**
 * @description 关闭所有 tag
 * @param {Object} context
 */
async function closeAll() {
    // 删除打开的页面 并在缓存设置中删除
    for (let i = state.opened.length - 1; i >= 0; i--) {
        if (state.opened[i].name === 'index') {
            continue
        }
        keepAliveRemove(state.opened[i].name)
        state.opened.splice(i, 1)
    }
    // 持久化
    opened2db()
    // 关闭所有的标签页后需要判断一次现在是不是在首页
    if (router.currentRoute.value.name !== 'index') {
        await router.push({ name: 'index' })
    }
}

/**
 * @class keepAlive
 * @description 从已经打开的页面记录中更新需要缓存的页面记录
 * @param {Object} state state
 */
function keepAliveRefresh () {
    state.keepAlive = state.opened.filter(item => isKeepAlive(item)).map(e => e.name)
}

/**
 * @description 删除一个页面的缓存设置
 * @param {Object} state state
 * @param {String} name name
 */
function keepAliveRemove (name) {
    const list = cloneDeep(state.keepAlive)
    const index = list.findIndex(item => item === name)
    if (index !== -1) {
        list.splice(index, 1)
        state.keepAlive = list
    }
}

/**
 * @description 增加一个页面的缓存设置
 * @param {Object} state state
 * @param {String} name name
 */
function keepAlivePush(name) {
    const keep = cloneDeep(state.keepAlive)
    keep.push(name)
    state.keepAlive = keep
}

/**
 * @class pool
 * @description 保存 pool (候选池)
 * @param {Object} state state
 * @param {Array} routes routes
 */
 function init (routes) {
    const pool = []
    const push = function (routes) {
        routes.forEach(route => {
        if (route.children && route.children.length > 0) {
            push(route.children)
        } else {
            if (!route.hidden) {
            const { meta, name, path } = route
            pool.push({ meta, name, path })
            }
        }
        })
    }
    push(routes)
    state.pool = pool
}

export const pageStore = {
    open,
    init,
    close,
    closeDirection,
    closeAll,
    openedLoad
}