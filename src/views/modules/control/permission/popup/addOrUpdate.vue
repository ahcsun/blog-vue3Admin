<template>
    <el-dialog v-model="visibleRef" :title="`${dataForm.id ? '编辑' : '新增'}权限`" width="514px">
        <el-form :show-message="false" ref="formRef" :model="dataForm" :rules="rules" label-width="80px">
            <el-form-item label="名称" prop="name">
                <el-input v-model.trim="dataForm.name" placeholder="请输入权限名称" />
            </el-form-item>
            <el-form-item label="代码" prop="code">
                <el-input v-model.trim="dataForm.code" placeholder="如 user:read（分类节点可留空）" />
            </el-form-item>
            <el-form-item label="模块" prop="module">
                <el-select v-model="dataForm.module" placeholder="请选择模块" style="width: 100%" clearable>
                    <el-option label="用户" value="user" />
                    <el-option label="博客" value="blog" />
                    <el-option label="分类" value="category" />
                    <el-option label="内容" value="content" />
                    <el-option label="访问控制" value="access" />
                    <el-option label="系统" value="system" />
                </el-select>
            </el-form-item>
            <el-form-item label="父级" prop="p_id">
                <el-tree-select
                    v-model="dataForm.p_id"
                    :data="parentOptions"
                    :props="{ value: 'id', label: 'name', children: 'children' }"
                    check-strictly
                    :render-after-expand="false"
                    placeholder="不选则为顶级"
                    style="width: 100%"
                    clearable
                    filterable
                />
            </el-form-item>
            <el-form-item label="是否分类" prop="isCategory">
                <el-radio-group v-model="dataForm.isCategory">
                    <el-radio :label="true">分类节点</el-radio>
                    <el-radio :label="false">权限节点</el-radio>
                </el-radio-group>
            </el-form-item>
            <el-form-item label="描述" prop="description">
                <el-input type="textarea" v-model="dataForm.description" :rows="3" maxlength="200" show-word-limit />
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
import { ElMessage } from "element-plus";
import { sysPermissionService } from "@/API/system.js";

let visibleRef = ref(false),
    formRef = ref(null),
    parentOptions = ref([]),
    dataForm = reactive({
        id: null,
        name: '',
        code: '',
        module: '',
        description: '',
        p_id: null,
        isCategory: false
    }),
    rules = reactive({
        name: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
        module: [{ required: true, message: '请选择模块', trigger: 'change' }]
    }),
    emit = defineEmits(['closeDrawer']);

const loadParentOptions = async () => {
    try {
        const res = await sysPermissionService.getTree();
        const tree = res.data || [];
        const filterCategory = (nodes) => {
            const result = [];
            for (const n of nodes) {
                if (n.isCategory) {
                    result.push({
                        ...n,
                        children: n.children?.length ? filterCategory(n.children) : undefined
                    });
                }
            }
            return result;
        };
        parentOptions.value = filterCategory(tree);
    } catch (e) {
        console.error(e);
    }
};

const init = async (params = {}) => {
    visibleRef.value = true;
    await nextTick();
    formRef.value?.resetFields();
    for (const key of Object.keys(params)) {
        if (dataForm.hasOwnProperty(key)) {
            dataForm[key] = params[key];
        }
    }
    await loadParentOptions();
};

const submitForm = () => {
    formRef.value?.validate(async (valid) => {
        if (!valid) return;
        const { id, name, code, module, description, p_id, isCategory } = dataForm;
        try {
            const payload = {
                name,
                code: code || null,
                module,
                description,
                p_id,
                isCategory
            };
            if (id) {
                await sysPermissionService.update(id, payload);
                ElMessage.success('更新成功');
            } else {
                await sysPermissionService.create(payload);
                ElMessage.success('创建成功');
            }
            visibleRef.value = false;
            emit("closeDrawer");
        } catch (err) {
            console.error(err);
        }
    });
};

defineExpose({ init });
</script>