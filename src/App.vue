
<template>
  <el-config-provider :locale="zhCN" size="default">
    <router-view />
  </el-config-provider>
</template>

<script setup>
import { onBeforeMount } from "vue";
import zhCN from "element-plus/es/locale/lang/zh-cn";
import util from "@/libs/util.js";

const i18nHandle = function (val) {
  util.cookies.setCookie("language", val);
  document.querySelector("html").setAttribute("lang", val);
};

onBeforeMount(() => {
   i18nHandle('zh-CN')
})

</script>

<style lang="scss">
// 框架样式
@import "@/assets/style/public-class.scss";
</style>