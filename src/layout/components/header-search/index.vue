<template>
  <el-tooltip effect="dark" :content="$t('layout.tooltip.search')" placement="bottom">
    <el-button class="btn-text can-hover" text @click="handleClick">
      <hc-icon name="search" style="font-size: 18px;" />
    </el-button>
  </el-tooltip>
</template>

<script>
export default {
  methods: {
    handleClick() {
      this.$emit('click')
    }
  }
}
</script>
