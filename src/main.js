import { createApp, h } from 'vue'
import App from '@/App.vue'
import router from '@/router'
import '@/permission'
import { userStore } from "@/store/modules/user.js";

// 核心插件
import hcAdmin from '@/plugins/hcAdmin'

const app = createApp({
    render() {
        return h(App)
    },
    mounted() {
        // 用户登录后从数据库加载一系列的设置
        userStore.load();
    },
})

app.use(hcAdmin).use(router).mount('#app')