<template>
  <el-dialog :title="props.mode === 'add' ? '添加角色' : '编辑角色'" v-model="visible" width="514px" @close="$emit('close')">
    <el-form :model="roleForm" :rules="formRules" ref="roleFormRef" label-width="80px">
      <el-form-item label="角色名" prop="name">
        <el-input v-model="roleForm.name" placeholder="请输入角色名称"></el-input>
      </el-form-item>
      <el-form-item label="父级" prop="parentId">
        <el-select style="width: 100%;" v-model="roleForm.parentId" placeholder="请选择父级" clearable>
          <el-option v-for="role in parentRoleOptions" :key="role.id" :label="role.name" :value="role.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input type="textarea" v-model="roleForm.description" placeholder="请输入角色描述" :rows="4" show-word-limit
          maxlength="200"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    required: true
  },
  mode: {
    type: String,
    required: true,
    validator: (value) => ['add', 'edit'].includes(value)
  },
  roleForm: {
    type: Object,
    required: true,
    default: () => ({
      id: null,
      name: '',
      parentId: null,
      description: ''
    })
  },
  parentRoleOptions: {
    type: Array,
    required: true,
    default: () => []
  }
})

const emit = defineEmits(['update:visible', 'save-role', 'close'])

const visible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

const roleFormRef = ref(null);

// 每次打开/关闭都清掉上一次的校验提示，避免残留红框和文字
watch(
  () => props.visible,
  async (visible) => {
    if (!visible) return;
    await nextTick();
    roleFormRef.value?.clearValidate();
  },
  { immediate: true }
);

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    { min: 2, max: 20, message: '角色名称长度为 2 到 20 个字符', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value && /^\s+$/.test(value)) {
          callback(new Error('角色名称不能全是空格'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  description: [
    { min: 5, max: 200, message: '角色描述长度为 5 到 200 个字符', trigger: 'blur' }
  ],
  parentId: [
    { required: false, message: '请选择父级角色', trigger: 'change' }
  ]
}

const handleSave = () => {
  if (!roleFormRef.value) return

  roleFormRef.value.validate((valid) => {
    if (valid) {
      emit('save-role')
    }
  })
}
</script>