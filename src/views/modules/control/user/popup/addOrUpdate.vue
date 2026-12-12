<template>
    <el-dialog v-model="visibleRef" :title="`${dataForm.id ? '编辑&配置' : '新增'}-用户`" width="514px">
        <el-form ref="formRef" :model="dataForm" :rules="rules" label-width="80px">
            <el-form-item label="用户名" prop="username">
                <el-input v-model.trim="dataForm.username" placeholder="请输入用户名" />
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
                <el-input v-model.trim="dataForm.email" placeholder="请输入邮箱" />
            </el-form-item>
            <template v-if="!dataForm.id">
                <el-form-item label="密码" prop="password">
                    <el-input v-model.trim="dataForm.password" type="password" placeholder="8~16位含字母数字特殊字符" />
                </el-form-item>
                <el-form-item label="确认密码" prop="confirmPassword">
                    <el-input v-model.trim="dataForm.confirmPassword" type="password" placeholder="请再次输入密码" />
                </el-form-item>
            </template>
            <el-form-item v-if="dataForm.id && isSuperAdmin" label="角色">
                <el-tag type="danger">超级管理员（系统内置，不可修改）</el-tag>
            </el-form-item>
            <el-form-item v-else-if="dataForm.id" label="角色" prop="roles">
                <el-tree-select
                    v-model="dataForm.roles"
                    :data="roleTreeData"
                    :props="treeProps"
                    multiple
                    check-strictly
                    :render-after-expand="false"
                    placeholder="请选择角色"
                    style="width: 100%"
                    clearable
                    filterable
                    :default-expand-all="true"
                />
            </el-form-item>
            <el-form-item v-if="dataForm.id" label="状态" prop="status">
                <el-radio-group v-model="dataForm.status">
                    <el-radio :label="1">启用</el-radio>
                    <el-radio :label="0">禁用</el-radio>
                </el-radio-group>
            </el-form-item>
        </el-form>
        <template #footer>
            <el-button @click="visibleRef = false">取消</el-button>
            <el-button type="primary" @click="submitForm">确认</el-button>
        </template>
    </el-dialog>
</template>

<script setup>
import { SUPER_ADMIN_CODE } from "@/constants/role.js";
import { nextTick, reactive, ref } from "vue";
import { ElMessage } from 'element-plus'
import { sysUserService, sysRoleService } from '@/API/system.js'
import { hasPermission } from "@/store/modules/permission.js";

// 响应式数据
const visibleRef = ref(false)
const formRef = ref(null)
const isSuperAdmin = ref(false)
const dataForm = reactive({
    id: null,
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    roles: [],
    status: 1
})

// 表单验证规则
const rules = reactive({
    username: [{ required: true, message: '请输入用户名', trigger: "blur" }],
    email: [
        { required: true, message: '请输入邮箱', trigger: "blur" },
        { type: 'email', message: '请输入正确的邮箱格式', trigger: "blur" }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { pattern: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[$@$!%*#?&])[A-Za-z\d$@$!%*#?&]{8,16}$/, message: '密码8~16位，含字母、数字、特殊字符', trigger: 'blur' }
    ],
    confirmPassword: [
        { required: true, message: '请确认密码', trigger: 'blur' },
        {
            validator: (rule, value, callback) => {
                if (value !== dataForm.password) {
                    callback(new Error('两次输入密码不一致'));
                } else {
                    callback();
                }
            },
            trigger: 'blur'
        }
    ],
    roles: [
        {
            required: true,
            message: '请至少选择一个角色',
            trigger: "change",
            validator: (rule, value, callback) => {
                if (!value || value.length === 0) {
                    callback(new Error('请至少选择一个角色'))
                } else {
                    callback()
                }
            }
        }
    ]
})

// 树形选择器配置
const treeProps = {
    value: 'id',
    label: 'name',
    children: 'children',
    disabled: 'isCategory'// 分类角色禁用，不能选择
}

// 角色树数据 - 只包含具体角色，排除虚拟分类
const roleTreeData = ref([])

const emit = defineEmits(['closeDrawer']);

// 初始化方法
const init = async (params = { id: null, username: '', status: 1, email: '', roles: []}) => {
  visibleRef.value = true;
  await nextTick()
  formRef.value?.resetFields();
  isSuperAdmin.value = Array.isArray(params.roles) && params.roles.some((role) => role && role.code === SUPER_ADMIN_CODE)
  for (var key of Object.keys(params)) {
    if (dataForm.hasOwnProperty(key)) {
      dataForm[key] = params[key]
    }
  }
  // 列表/详情返回的 roles 是对象数组，el-tree-select 需要的是角色 id 数组
  if (Array.isArray(dataForm.roles)) {
    dataForm.roles = dataForm.roles
      .map((role) => (role && typeof role === "object" ? role.id : role))
      .filter((id) => id !== null && id !== undefined)
      .map((id) => Number(id));
  }
  await fetchRoleTree();
}

// 从API获取并处理角色数据
const fetchRoleTree = async () => {
    try {
        const response = await sysRoleService.getTree()
        // 超级管理员角色不可通过用户管理分配
        const filterSuper = (nodes) => (nodes || [])
            .filter((node) => node.code !== SUPER_ADMIN_CODE)
            .map((node) => ({
                ...node,
                children: node.children?.length ? filterSuper(node.children) : [],
            }))
        roleTreeData.value = filterSuper(response.data || [])
    } catch (error) {
        console.error('获取角色树失败:', error)
    }
}

const submitForm = () => {
    formRef.value?.validate(async (valid) => {
        if (!valid) return;
        const { id, username, email, password, confirmPassword, status, roles } = dataForm;
        try {
            if (id) {
                // 没 user:update 权限，直接 return，不调后端
                if (!hasPermission("user:update")) {
                    ElMessage.warning("没有编辑用户权限");
                    return;
                }
                await sysUserService.update(id, { username, email, status });
                await sysUserService.assignRoles(id, roles || []);
                ElMessage.success('更新成功');
            } else {
                // 没 user:create 权限，直接 return，不调后端
                if (!hasPermission("user:create")) {
                    ElMessage.warning("没有新增用户权限");
                    return;
                }
                await sysUserService.create({
                    username,
                    email,
                    password,
                    confirmPassword,
                });
                ElMessage.success('创建成功');
            }
            visibleRef.value = false;
            emit("closeDrawer");
        } catch (err) {
            console.error(err);
        }
    });
}

defineExpose({
    init,
});
</script>