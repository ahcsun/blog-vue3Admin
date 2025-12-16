// ElementPlus
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";

// 组件
import componentsInit from "@/components";

// svg 图标
import '@/assets/svg-icons/iconfont.js'

// 国际化
import zhCNLocale from "element-plus/dist/locale/zh-cn";

// i18n
import i18n, { messages } from "@/i18n";

export default {
  async install(app) {
    // 初始化自定义组件
    componentsInit(app);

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

    // 使用插件
    app.use(ElementPlus, {
        size: "default",
        locale: zhCNLocale,
      }).use(i18n);
  },
};
