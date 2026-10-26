<template>
    <hc-container v-loading="loading">
        <el-form :model="form" label-width="110px" style="max-width: 640px;">
            <el-form-item label="联系邮箱">
                <el-input v-model="form.email" />
            </el-form-item>
            <el-form-item label="后台入口">
                <el-input v-model="form.adminUrl" />
            </el-form-item>
            <el-form-item label="备案链接">
                <el-input v-model="form.icpUrl" />
            </el-form-item>
            <el-form-item label="起始年份">
                <el-input-number v-model="form.startYear" :min="2000" :max="2100" controls-position="right" />
            </el-form-item>
            <el-form-item label="统计链接">
                <el-input v-model="form.statUrl" />
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="handleSave">保存</el-button>
            </el-form-item>
        </el-form>
    </hc-container>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)

const form = reactive({
    email: 'ahcsun@outlook.com',
    adminUrl: 'http://admin.huangchangarticle.com',
    icpUrl: 'https://beian.miit.gov.cn',
    startYear: 2021,
    statUrl: 'http://mtool.chinaz.com'
})

function handleSave() {
    ElMessage.success('保存成功')
}
</script>