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
                <el-button v-if="hasPermission('site:setting')" type="primary" @click="handleSave">保存</el-button>
            </el-form-item>
        </el-form>
    </hc-container>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { settingSer } from '@/API/blog/index.js'
import { hasPermission } from "@/store/modules/permission.js";


const loading = ref(false)
const form = reactive({ email: '', adminUrl: '', icpUrl: '', startYear: 2021, statUrl: '' })

onMounted(async () => {
    loading.value = true
    try {
        const res = await settingSer._get('site_footer')
        Object.assign(form, res.data || {})
    } finally {
        loading.value = false
    }
})

async function handleSave() {
    try {
        await settingSer._save('site_footer', form)
        ElMessage.success('保存成功')
    } catch (e) {
        console.error(e)
    }
}
</script>