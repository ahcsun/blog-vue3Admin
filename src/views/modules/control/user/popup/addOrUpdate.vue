<template>
    <el-dialog v-model="visibleRef" :title="`${dataForm.id ? '编辑' : '新增'}用户`" width="514px">
        <el-form :show-message="false" ref="formRef" :model="dataForm" :rules="rules" label-width="80px">
            <el-form-item label="用户名" prop="name">
                <el-input v-model.trim="dataForm.name" placeholder="请输入用户名" />
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
                <el-input v-model.trim="dataForm.email" placeholder="请输入邮箱" />
            </el-form-item>
            <el-form-item label="角色" prop="roleIds">
                <el-tree-select
                    v-model="dataForm.roleIds"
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
            <el-form-item label="状态" prop="status">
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
import { nextTick, reactive, ref } from "vue";
import { ElMessageBox } from 'element-plus'

// 响应式数据
const visibleRef = ref(false)
const formRef = ref(null)
const dataForm = reactive({
    id: null,
    name: '',
    email: '',
    roleIds: [],
    status: 1
})

// 表单验证规则
const rules = reactive({
    name: [{ required: true, message: '请输入用户名', trigger: "blur" }],
    email: [
        { required: true, message: '请输入邮箱', trigger: "blur" },
        { type: 'email', message: '请输入正确的邮箱格式', trigger: "blur" }
    ],
    roleIds: [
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
    disabled: 'isCategory' // 分类角色禁用，不能选择
}

// 角色树数据 - 只包含具体角色，排除虚拟分类
const roleTreeData = reactive([
    {
        id: 1,
        name: '系统管理',
        isCategory: true, // 标记为分类，会被禁用
        children: [
            { id: 4, name: '超级管理员' },
            { id: 5, name: '安全管理员' },
            {
                id: 6, 
                name: '运维管理',
                isCategory: true, // 标记为分类，会被禁用
                children: [
                    { id: 7, name: '运维管理员' },
                    { id: 8, name: '数据库管理员' },
                    { id: 9, name: '系统监控员' }
                ]
            }
        ]
    },
    {
        id: 2,
        name: '内容管理',
        isCategory: true, // 标记为分类，会被禁用
        children: [
            { id: 10, name: '内容主管' },
            { id: 11, name: '内容编辑' },
            { id: 12, name: '内容审核' }
        ]
    },
    {
        id: 3,
        name: '用户管理',
        isCategory: true, // 标记为分类，会被禁用
        children: [
            { id: 13, name: '用户管理员' },
            { id: 14, name: '用户审核员' },
            { id: 15, name: 'VIP用户' },
            { id: 16, name: '普通用户' }
        ]
    }
])

const emit = defineEmits(['closeDrawer']);

// 初始化方法
const init = async (params = { id: null, name: '', status: 1, email: '', roleIds: []}) => {
  visibleRef.value = true;
  await nextTick()
  formRef.value.resetFields();
  for (var key of Object.keys(params)) {
    if (dataForm.hasOwnProperty(key)) {
      dataForm[key] = params[key]
    }
  }
}

// 从API获取并处理角色数据
const fetchRoleTree = async () => {
    try {
        const response = await roleSer.getRoleTree()
        // 处理数据，为分类角色添加 isCategory 标记
        const processRoles = (roles) => {
            return roles.map(role => ({
                ...role,
                isCategory: role.isCategory || false, // 确保有 isCategory 字段
                children: role.children ? processRoles(role.children) : []
            }))
        }
        roleTreeData.value = processRoles(response.data)
    } catch (error) {
        console.error('获取角色树失败:', error)
    }
}

// 提交表单
const submitForm = () => {
    formRef.value?.validate(async (valid) => {
        if (!valid) return;
        const { id } = dataForm;
        try {
            // 这里应该是用户相关的API调用
            // await (id ? userSer._update(dataForm) : userSer._create(dataForm));
            
            ElMessageBox.confirm(
                `${id ? '更新' : '创建'}成功，是否退出${id ? '编辑' : '新增'}用户页面`, 
                "提示", 
                {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: "success",
                }
            ).then(() => {
                emit("closeDrawer");
                visibleRef.value = false;
            }).catch(() => {
                emit("closeDrawer");
                visibleRef.value = false;
            });
        } catch (err) {
            console.error(err);
        }
    });
}

defineExpose({
    init,
});
</script>