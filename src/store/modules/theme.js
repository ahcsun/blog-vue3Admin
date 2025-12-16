import {
    readonly,
    reactive
} from 'vue'
import setting from '@/setting.js'
import util from '@/libs/util.js'

const {
    theme: {
        list
    }
} = setting;

// 创建默认的相应数据
const state = reactive({
    // 主题
    list,
    // 现在激活的主题 这应该是一个名字 不是对象
    activeName: list[0].name
})

export const themeState = readonly(state)

/**
 * @description 返回当前的主题信息 不是一个名字 而是当前激活主题的所有数据
 */
function activeSetting() {
    return state.list.find(theme => theme.name === state.activeName)
}

/**
 * @description 将 vuex 中的主题应用到 dom
 */
async function dom() {
    document.body.className = `theme-${state.activeName}`
}

/**
 * @description 激活一个主题
 * @param {Object} state vuex state
 * @param {String} themeName 需要激活的主题名称
 */
async function set(themeName) {
    return new Promise(async resolve => {
        // 检查这个主题在主题列表里是否存在
        state.activeName = state.list.find(e => e.name === themeName) ? themeName : state.list[0].name
            // 将 vuex 中的主题应用到 dom
        dom()
            // 持久化
        util.db.set('theme-activeName', state.activeName)
            // end
        resolve()
    })
}

/**
 * @description 从持久化数据加载主题设置     
 */
async function load() {
    // store 赋值
    const activeName = await util.db.get('theme-activeName')

    // 检查这个主题在主题列表里是否存在
    if (state.list.find(e => e.name === activeName)) {
        state.activeName = activeName
    } else {
        state.activeName = state.list[0].name
            // 持久化
        util.db.set('theme-activeName', state.activeName)
    }
    // 将 vuex 中的主题应用到 dom
    dom()
}

export const themeStore = {
    activeSetting,
    load,
    set
}