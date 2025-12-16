<template>
  <el-tooltip
    effect="dark"
    :content="active ? $t('layout.tooltip.fullscreenActive') : $t('layout.tooltip.fullscreen')"
    placement="bottom">
    <el-button class="hc-mr btn-text can-hover" type="text" @click="toggle">
      <hc-icon v-if="active" name="compress"/>
      <hc-icon v-else name="arrows-alt" style="font-size: 16px"/>
    </el-button>
  </el-tooltip>
</template>

<script>
import { mapState, mapActions } from 'vuex'
export default {
  computed: {
    ...mapState('D2admin/fullscreen', [
      'active'
    ])
  },
  methods: {
    ...mapActions('D2admin/fullscreen', [
      'toggle'
    ])
  }
}
</script>
