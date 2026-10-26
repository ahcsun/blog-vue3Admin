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
    name: '黄椿城的博客',
    description: '东方红，太阳升',
    keywords: '博客, 技术, 生活',
    showLicense: true
})

function handleSave() {
    ElMessage.success('保存成功')
}
</script>