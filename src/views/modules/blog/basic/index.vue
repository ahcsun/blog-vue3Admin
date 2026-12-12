<template>
    <hc-container v-loading="loading">
        <el-form :model="form" label-width="110px" style="max-width: 640px;">
            <el-form-item label="站点名称">
                <el-input v-model="form.name" />
            </el-form-item>
            <el-form-item label="站点描述">
                <el-input v-model="form.description" type="textarea" :rows="3" />
            </el-form-item>
            <el-form-item label="SEO 关键词">
                <el-input v-model="form.keywords" placeholder="多个用逗号分隔" />
            </el-form-item>
            <el-form-item label="文章版权">
                <el-switch v-model="form.showLicense" />
                <span class="text-desc hc-ml-5">关闭后文章详情页底部不显示版权声明</span>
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
const form = reactive({ name: '', description: '', keywords: '', showLicense: true })

onMounted(async () => {
    loading.value = true
    try {
        const res = await settingSer._get('site_basic')
        Object.assign(form, res.data || {})
    } finally {
        loading.value = false
    }
})

async function handleSave() {
    try {
        await settingSer._save('site_basic', form)
        ElMessage.success('保存成功')
    } catch (e) {
        console.error(e)
    }
}
</script>