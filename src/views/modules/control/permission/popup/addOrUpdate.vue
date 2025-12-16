<template>
    <el-dialog v-model="visibleRef" :title="`${dataForm.id ? '编辑' : '新增'}`" width="514px">
        <el-form :show-message="false" ref="formRef" :model="dataForm" :rules="rules" label-width="80px">
            <el-form-item label="用户名" prop="name">
                <el-input v-model.trim="dataForm.name" />
            </el-form-item>
            <el-form-item label="邮箱" prop="name">
                <el-input v-model.trim="dataForm.name" />
            </el-form-item>
            <el-form-item label="角色" prop="status">
                <el-select style="width: 100%;" v-model="dataForm.status" placeholder="请选择状态" clearable>
                    <el-option label="管理员" value="0" />
                    <el-option label="普通用户" value="1" />
                </el-select>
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
import { categorySer } from '@/API/blog/index.js'

let visibleRef = ref(true),
    formRef = ref(null),
    dataForm = reactive({
        id: null,
        name: '',
        status: 1,
        sort_order: 1
    }),
    rules = reactive({
        name: [{ required: true, trigger: "blur" }],
        sort_order: [{ required: true, trigger: "blur" }],
    }),
    emit = defineEmits(['closeDrawer']);

const init = async (params = { id: null, name: '', status: 1, sort_order: 1 }) => {
    visibleRef.value = true;
    await nextTick()
    formRef.value.resetFields();
    for (var key of Object.keys(params)) {
        if (dataForm.hasOwnProperty(key)) {
            dataForm[key] = params[key]
        }
    }
},
    submitForm = () => {
        formRef.value.validate(async (valid) => {
            if (!valid) return;
            const { id } = dataForm;
            try {
                await (id ? categorySer._update(dataForm) : categorySer._create(dataForm));
                ElMessageBox.confirm(`${id ? '更新' : '创建'}成功，是否退出${id ? '编辑' : '新增'}分类页面`, "提示", {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: "success",
                }).then(() => {
                    emit("closeDrawer");
                    visibleRef.value = false;
                }).catch(() => emit("closeDrawer"));
            } catch (err) {
                throw new Error(err);
            }
        });
    }

defineExpose({
    init,
});
</script>