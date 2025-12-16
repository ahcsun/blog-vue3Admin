<template>
  <el-popover :visible="visible" placement="bottom" :width="195">
    <p><i class="el-icon el-alert__icon is-light"><svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M512 64a448 448 0 1 1 0 896 448 448 0 0 1 0-896zm0 192a58.432 58.432 0 0 0-58.24 63.744l23.36 256.384a35.072 35.072 0 0 0 69.76 0l23.296-256.384A58.432 58.432 0 0 0 512 256zm0 512a51.2 51.2 0 1 0 0-102.4 51.2 51.2 0 0 0 0 102.4z"></path></svg></i> 确认要删除该条数据吗?</p>
    <div style="text-align: right;">
      <el-button size="small" text @click="visible = false">取消</el-button>
      <el-button size="small" type="primary" @click="emit('confirm'); visible = false">确认</el-button>
    </div>
    <template #reference>
      <el-button :disabled="isDisabled" :size="props.size" @click="visible = true">删除</el-button>
    </template>
  </el-popover>
</template>

<script setup>
import { ref } from 'vue'
const props = defineProps({
    size: {
        type: String,
        default: 'default'
    },
    isDisabled : {
      type: Boolean,
      default: false
    }
})

var visible = ref(false);
const emit = defineEmits(['confirm']);

</script>

<style lang="scss" scoped>
.is-light{
    color: #e6a23c;
}
</style>