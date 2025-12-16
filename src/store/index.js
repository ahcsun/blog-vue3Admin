import {
    readonly,
    reactive,
    inject
} from 'vue'



const key = Symbol(); //Provide的key

//在传入的vue应用实例中提供数据
export function provideTranstionStore(app) {

    // 创建默认的相应数据
    const state = reactive({
        active: ''
    })

    app.provide(key, {
        state: readonly(state),
    })
}

// 得到数据
export function useTranstionStore(defaultData = null) {
    return inject(key, defaultData)
}

export default {
    async install(app) {
        console.log(app)
    }
}