import {
    readonly,
    reactive,
} from 'vue'
import setting from '@/setting.js'
import util from '@/libs/util.js'

// 创建默认的相应数据
const state = reactive({
    // 是否开启页面过度动画
    active: setting.transition.active
})

export const tranState = readonly(state);

/**
 * 从数据库读取页面过渡动画设置
 */
async function load() {
   state.active = util.db.get('transition-active','boolean', setting.transition.active);
}

export const transtionStore = {
     load
}