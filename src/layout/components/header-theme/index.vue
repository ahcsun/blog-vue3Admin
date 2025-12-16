<template>
  <div>
    <el-tooltip effect="dark" :content="$t('layout.tooltip.theme')" placement="bottom">
      <el-button text class="btn-text can-hover" @click="dialogVisible = true">
        <hc-icon name="diamond" style="font-size: 16px" />
      </el-button>
    </el-tooltip>
    <el-dialog :title="$t('layout.tooltip.theme')" width="600px" v-model="dialogVisible">
      <hc-theme-list />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from "@vue/reactivity";
import hcThemeList from "./components/hc-theme-list/index.vue";
var dialogVisible = ref(false);
</script>
