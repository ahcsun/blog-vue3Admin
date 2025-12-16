<template>
  <div class="page">
    <p class="page_title">404 page not found</p>
    <el-button class="hc-mt" @click="goBack"> 返回首页 </el-button>
  </div>
</template>


<script>
import { useRouter } from "vue-router";

export default {
  name: "404",
  setup() {
    const router = useRouter();
    const goBack = () => {
      router.replace({ path: "/" });
    };
    return {
      goBack,
    };
  },
};
</script>


<style lang="scss" scoped>
.page {
  background: #303133;
  background-blend-mode: multiply, multiply;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  .page_title {
    font-size: 20px;
    color: #fff;
  }
}
</style>
