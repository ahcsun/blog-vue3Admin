<template>
  <div>
    <el-tooltip
      effect="dark"
      :content="$t('layout.tooltip.theme')"
      placement="bottom"
    >
      <el-button
        class="hc-ml-0 hc-mr btn-text can-hover"
        text
        @click="dialogVisible = true"
      >
        <hc-icon name="diamond" style="font-size: 16px" />
      </el-button>
    </el-tooltip>
    <el-dialog
      :title="$t('layout.tooltip.theme')"
      width="600px"
      v-model="dialogVisible"
      :append-to-body="true"
    >
      <hc-theme-list style="margin-top: -25px" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from "@vue/reactivity";
import hcThemeList from "./components/hc-theme-list/index.vue";
var dialogVisible = ref(false);
</script>
