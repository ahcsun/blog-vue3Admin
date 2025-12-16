<template>
    <el-dialog v-model="visibleRef" :title="`审核文章 - ${titleRef}`" width="514px">
        <el-form :show-message="false" ref="formRef" :model="dataForm" label-width="80px">
            <el-form-item label="审核意见">
                <el-input v-model="dataForm.comment" type="textarea" :rows="4" placeholder="请输入审核意见" />
            </el-form-item>
            <el-form-item label="审核结果">
                <el-radio-group v-model="dataForm.result">
                    <el-radio label="approve">通过</el-radio>
                    <el-radio label="reject">驳回</el-radio>
                </el-radio-group>
            </el-form-item>
        </el-form>
        <template #footer>
            <el-button @click="visibleRef = false">取消</el-button>
            <el-button @click="submitForm">提交审核</el-button>
        </template>
    </el-dialog>
</template>
<script setup>
import { nextTick, reactive, ref } from "vue";
import { ElMessage } from 'element-plus'
import { categorySer } from '@/API/blog/index.js'

let visibleRef = ref(true),
    formRef = ref(null),
    dataForm = reactive({
        comment: '',
        result: 'approve',
    }),
    titleRef = ref(''),
    emit = defineEmits(['closeDrawer']);

const init = async (params, { title = ''}) => {
    visibleRef.value = true;
    await nextTick()
    titleRef.value = title;
    for (var key of Object.keys(dataForm)) {
        if (params.hasOwnProperty(key)) {
            dataForm[key] = params[key]
        } else {
            dataForm[key] = '';
        }
    }
},
    submitForm = () => {
        formRef.value.validate(async (valid) => {
            if (!valid) return;
            const { result } = dataForm;
            try {
                // 实际项目中调用API
                ElMessage.success(`审核${result === 'approve' ? '通过' : '驳回'}成功`)
                visibleRef.value = false;
            } catch (error) {
                console.error('审核操作失败:', error);
                ElMessage.error('审核操作失败');
            }finally {
               emit("closeDrawer");
            }
        });
    }

defineExpose({
    init,
});
</script>