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
            <el-button type="primary" :loading="submittingRef" @click="submitForm">提交审核</el-button>
        </template>
    </el-dialog>
</template>

<script setup>
import { nextTick, reactive, ref } from "vue";
import { ElMessage } from 'element-plus'
import { articleSer } from '@/API/blog/index.js'

// 弹窗默认关闭
let visibleRef = ref(false),
    formRef = ref(null),
    submittingRef = ref(false),
    // 审核结果默认通过，审核意见默认空
    dataForm = reactive({
        id: null,
        comment: '',
        result: 'approve',
    }),
    // 显示在标题里的文章标题
    titleRef = ref(''),
    emit = defineEmits(['closeDrawer']);

// 初始化：params 里带 { result }，options 里带文章 { id, title }
const init = async (params, { title = '', id = null } = {}) => {
    visibleRef.value = true;
    await nextTick();
    titleRef.value = title;
    dataForm.id = id;
    // 结果优先用外部传的，否则默认 approve
    dataForm.result = params?.result || 'approve';
    dataForm.comment = '';
}

const submitForm = async () => {
    if (submittingRef.value) return;
    // 没 article id 直接报错
    if (!dataForm.id) {
        ElMessage.warning('文章 id 丢失，无法审核');
        return;
    }
    submittingRef.value = true;
    try {
        // 审核结果 → 目标状态
        // approve → published（已发布）
        // reject  → rejected（已驳回）
        const targetStatus = dataForm.result === 'approve' ? 'published' : 'rejected';

        // TODO：审核意见 comment 后端 Article 模型暂无字段存储，当前只更新状态
        // 后续要存审核意见，需要在 blog_articles 表加 review_comment 字段
        await articleSer._update({
            id: dataForm.id,
            status: targetStatus,
        });

        ElMessage.success(`审核${dataForm.result === 'approve' ? '通过' : '驳回'}成功`);
        visibleRef.value = false;
        emit("closeDrawer");
    } catch (error) {
        console.error('审核操作失败:', error);
        // 失败时不关弹窗，让用户看到错误
        ElMessage.error(error?.msg || error?.message || '审核操作失败');
    } finally {
        submittingRef.value = false;
    }
}

defineExpose({
    init,
});
</script>