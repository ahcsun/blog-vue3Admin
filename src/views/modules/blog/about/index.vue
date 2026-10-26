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
    intro: '欢迎来到我的个人空间',
    meaning: '记录编程笔记和生活随想',
    tech: '基于 Nuxt 4 构建',
    contact: '欢迎订阅本站 RSS'
})

function handleSave() {
    ElMessage.success('保存成功')
}
</script>