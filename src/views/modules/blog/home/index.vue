<script setup>
import { ref } from 'vue'

// 静态数据，后续换成接口
const stats = ref([
    { label: '文章总数', value: 40, icon: 'Document' },
    { label: '评论总数', value: 128, icon: 'ChatDotSquare' },
    { label: '相册数', value: 11, icon: 'Picture' },
    { label: '今日访问', value: 56, icon: 'View' }
])

const recentArticles = ref([
    { id: 1, title: 'Vue 3 组合式 API 到底比 Options API 好在哪', created_at: '2025-08-10', view_count: 120 },
    { id: 2, title: 'CSS 瀑布流布局的三种实现方式对比', created_at: '2025-08-09', view_count: 98 },
    { id: 3, title: 'Nuxt 4 目录结构变了哪些', created_at: '2025-08-08', view_count: 76 }
])
</script>

<template>
    <hc-container>
        <el-row :gutter="16">
            <el-col v-for="item in stats" :key="item.label" :span="6">
                <el-card shadow="hover" class="stat-card">
                    <div class="stat-card__label">{{ item.label }}</div>
                    <div class="stat-card__value">{{ item.value }}</div>
                </el-card>
            </el-col>
        </el-row>

        <el-card shadow="never" class="recent-card">
            <template #header>
                <span>最近发布</span>
            </template>
            <el-table :data="recentArticles" style="width: 100%">
                <el-table-column prop="title" label="标题" />
                <el-table-column prop="created_at" label="发布时间" width="140" />
                <el-table-column prop="view_count" label="阅读" width="100" />
            </el-table>
        </el-card>
    </hc-container>
</template>

<style scoped lang="scss">
.stat-card {
    margin-bottom: 16px;

    &__label {
        font-size: 13px;
        color: #909399;
        margin-bottom: 8px;
    }

    &__value {
        font-size: 26px;
        font-weight: 600;
        color: #303133;
    }
}

.recent-card {
    margin-top: 16px;
}
</style>