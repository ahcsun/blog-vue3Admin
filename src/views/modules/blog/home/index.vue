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
                <el-table-column prop="created_at" label="发布时间" width="200" />
                <el-table-column prop="view_count" label="阅读" width="100" />
            </el-table>
        </el-card>
    </hc-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { sysDashboardService } from '@/API/blog/index.js'

const stats = ref([])
const recentArticles = ref([])

onMounted(async () => {
    try {
        const res = await sysDashboardService.getStats()
        stats.value = res.data?.stats || []
        recentArticles.value = (res.data?.recentArticles || []).map((a) => ({
            id: a.id,
            title: a.title,
            created_at: a.created_at,
            view_count: a.view_count,
        }))
    } catch (e) {
        console.error(e)
    }
})
</script>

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