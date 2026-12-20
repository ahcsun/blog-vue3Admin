// ElMessage / ElMessageBox / ElNotification 是显式函数调用，按需组件解析不会自动带样式
import "element-plus/es/components/message/style/css";
import "element-plus/es/components/message-box/style/css";
import 'element-plus/es/components/notification/style/css'

// v-loading 指令显式注册，避免按需解析遗漏
import { ElLoading } from "element-plus";

// 组件
import componentsInit from "@/components";

// svg 图标
import '@/assets/svg-icons/iconfont.js'

// i18n
import i18n, { messages } from "@/i18n";

export default {
  async install(app) {
    // 初始化自定义组件
    componentsInit(app);
    app.directive("loading", ElLoading.directive);

    // 当前的 baseUrl
    app.config.globalProperties.$baseUrl = import.meta.env.BASE_URL;

    //国际化对象
    app.config.globalProperties.$i18n = i18n;

    // 多国语选项
    app.config.globalProperties.$languages = Object.keys(messages).map(
      (langlage) => ({
        label: messages[langlage]._lang,
        value: langlage,
      })
    );

    // Element Plus 组件由 unplugin-vue-components 按需引入，
    // locale/size 统一在 App.vue 的 el-config-provider 上设置
    app.use(i18n);
  },
};
