<template>
    <hc-container v-loading="loading">
        <el-form :model="form" label-width="110px" style="max-width: 720px;">
            <el-form-item label="站点介绍">
                <el-input v-model="form.intro" type="textarea" :rows="4" />
            </el-form-item>
            <el-form-item label="博客意义">
                <el-input v-model="form.meaning" type="textarea" :rows="4" />
            </el-form-item>
            <el-form-item label="技术说明">
                <el-input v-model="form.tech" type="textarea" :rows="4" />
            </el-form-item>
            <el-form-item label="联系说明">
                <el-input v-model="form.contact" type="textarea" :rows="4" />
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
const form = reactive({ intro: '', meaning: '', tech: '', contact: '' })

onMounted(async () => {
    loading.value = true
    try {
        const res = await settingSer._get('site_about')
        Object.assign(form, res.data || {})
    } finally {
        loading.value = false
    }
})

async function handleSave() {
    try {
        await settingSer._save('site_about', form)
        ElMessage.success('保存成功')
    } catch (e) {
        console.error(e)
    }
}
</script>