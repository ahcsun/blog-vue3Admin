import {
    readonly,
    reactive,
} from 'vue'


// 创建默认的相应数据
const state = reactive({
    // 灰度
    active: false
})

export const grayState = readonly(state)

/**
 * @description 切换灰度状态
 */
async function toggle() {
    state.active = !state.active
}
/**
 * @description 设置灰度模式
 * @param {Boolean} active active
 */
async function set(active) {
    state.active = active
}

export const grayStore = {
    toggle,
    set
}