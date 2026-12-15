import { createApp, h, watch, computed, onMounted } from "vue";
import App from "@/App.vue";
import router from "@/router";
import "@/permission";
import { userStore } from "@/store/modules/user.js";
import { menuStore, menuState } from "@/store/modules/menu.js";

// 部署后旧 chunk 被清理导致动态导入失败时，自动刷新页面恢复
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  window.location.reload();
});

// 核心插件
import hcAdmin from "@/plugins/hcAdmin";

const app = createApp({
  setup() {
    // 组装左侧菜单查询集合，目前功能和项目菜单只做前端显示没有重定向首页，需要提取出功能菜单下的子菜单集合
    const menuSide = computed(() => menuState.header.reduce((acc, item) => item.path === undefined ? [...acc, ...item.children] : [...acc, item], []));
    // 用户登录后加载设置
    onMounted(() => {
      userStore.load();
    });
    // 监听路由变化
    watch(() => router.currentRoute.value.matched,
      (matched) => {
        if (matched.length > 0) {
          const targetMenu = menuSide.value.find( menu => menu.path === matched[0].path);
          menuStore.asideSet(targetMenu ? targetMenu.children : []);
        }
      },
      { immediate: true }
    );
    return () => h(App);
  },
});

app.use(router).use(hcAdmin).mount("#app");