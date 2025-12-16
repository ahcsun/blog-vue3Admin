<template>
  <el-table size="small" :data="themeState.list" v-bind="{ showHeader: false, border: true }">
    <el-table-column prop="title" align="center" />
    <el-table-column width="120">
      <template #default="{ row }">
        <div
          class="theme-preview"
          :style="{
            backgroundImage: `url(${$baseUrl}${row.preview})`,
          }"
        ></div>
      </template>
    </el-table-column>
    <el-table-column prop="address" align="center" width="200">
      <template #default="{ row }">
        <el-button
          v-if="themeState.activeName === row.name"
          type="success"
          icon="el-icon-check"
          round
        >
          {{ $t("theme.list.buttonActive") }}
        </el-button>
        <el-button v-else round @click="handleSelectTheme(row.name)">
          {{ $t("theme.list.button") }}
        </el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup >
import { themeState, themeStore } from "@/store/modules/theme.js"

const  handleSelectTheme = (name) => {
      themeStore.set(name)
}
</script>

<style lang="scss" scoped>
.theme-preview {
  height: 50px;
  width: 100px;
  border-radius: 4px;
  background-size: cover;
  border: 1px solid $color-border-1;
}
</style>
