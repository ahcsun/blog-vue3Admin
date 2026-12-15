<template>
    <hc-container v-loading="loading">
        <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
            <div>
                <label>关键词</label>
                <el-input v-model.trim="dataForm.keyword" placeholder="内容或用户名" class="input hc-mr-15" clearable />
                <label>状态</label>
                <el-select v-model="dataForm.status" placeholder="全部" clearable class="hc-mr-15" style="width: 120px;">
                    <el-option label="待审核" value="pending" />
                    <el-option label="已通过" value="approved" />
                    <el-option label="垃圾评论" value="spam" />
                </el-select>
                <el-button @click="getData">搜索</el-button>
            </div>
        </el-row>

        <el-table :data="groupedList" row-key="id" :tree-props="{ children: 'children' }" default-expand-all border>
            <el-table-column label="所属文章" width="260" show-overflow-tooltip>
                <template #default="{ row }">
                    <template v-if="row.isArticleParent">
                        <div class="article-parent">
                            <span class="article-parent__title" :title="row.article?.title">{{ row.article?.title || '未知文章' }}</span>
                            <span class="article-parent__count">共 {{ row.children.length }} 条评论</span>
                        </div>
                    </template>
                    <span v-else class="text-desc">评论</span>
                </template>
            </el-table-column>
            <el-table-column label="评论者" width="120" align="center">
                <template #default="{ row }">
                    {{ row.isArticleParent ? '' : (row.user_info?.username || '匿名用户') }}
                </template>
            </el-table-column>
            <el-table-column label="内容" min-width="260">
                <template #default="{ row }">
                    {{ row.isArticleParent ? '' : row.content }}
                </template>
            </el-table-column>
            <el-table-column label="时间" width="160" align="center">
                <template #default="{ row }">
                    {{ row.isArticleParent ? '' : util.formatDateTime(row.created_at) }}
                </template>
            </el-table-column>
            <el-table-column label="状态" width="90" align="center">
                <template #default="{ row }">
                    <template v-if="!row.isArticleParent">
                        <el-tag v-if="row.status === 'pending'" type="warning">待审</el-tag>
                        <el-tag v-else-if="row.status === 'approved'" type="success">通过</el-tag>
                        <el-tag v-else type="info">垃圾</el-tag>
                    </template>
                </template>
            </el-table-column>
            <el-table-column label="操作" width="250" fixed="right">
                <template #default="{ row }">
                    <template v-if="!row.isArticleParent">
                        <el-button v-if="row.status === 'pending'" link size="small" type="success"
                            @click="handleStatus(row, 'approved')">通过</el-button>
                        <el-button v-if="row.status === 'pending'" link size="small" type="warning"
                            @click="handleStatus(row, 'spam')">标记垃圾</el-button>
                        <el-button link size="small" type="danger" @click="handleDelete(row)">删除</el-button>
                    </template>
                </template>
            </el-table-column>
        </el-table>

        <div class="hc-mt hc-clearfix">
            <hc-pagination v-model:page="dataForm.page" v-model:limit="dataForm.limit" :total="total"
                @current="getData" />
        </div>
    </hc-container>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import util from "@/libs/util.js";
import hcPagination from "../../components/hcPagination.vue"
import { commentSer } from '@/API/blog/index.js'

const loading = ref(false)
const total = ref(0)
const list = ref([])
const dataForm = reactive({ page: 1, limit: 10, keyword: '', status: '' })

// 以文章为父节点分组展示，避免评论全部平铺
const groupedList = computed(() => {
    const map = new Map()
    list.value.forEach((item) => {
        const key = item.article_id
        if (!map.has(key)) {
            map.set(key, {
                id: `article-${key}`,
                isArticleParent: true,
                article: item.article || null,
                children: [],
            })
        }
        map.get(key).children.push(item)
    })
    return [...map.values()]
})

const getData = async () => {
    loading.value = true
    try {
        const params = { page: dataForm.page, page_size: dataForm.limit, is_article: 1, is_user: 1 }
        if (dataForm.keyword) params.content = dataForm.keyword
        if (dataForm.status) params.status = dataForm.status
        const res = await commentSer._getData(params)
        list.value = res.data?.list || []
        total.value = res.data?.meta?.total || 0
    } finally {
        loading.value = false
    }
}

const handleStatus = async (row, status) => {
    try {
        await commentSer._update({ id: row.id, status })
        ElMessage.success('操作成功')
        getData()
    } catch (e) { console.error(e) }
}

const handleDelete = (row) => {
    ElMessageBox.confirm('确定删除这条评论吗？', '提示', { type: 'warning' })
        .then(async () => {
            await commentSer._del({ id: row.id })
            ElMessage.success('删除成功')
            getData()
        })
        .catch(() => {})
}

onMounted(getData)
</script>
<style scoped lang="scss">
.article-parent {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 0;

    &__title {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 600;
        color: #303133;
    }

    &__count {
        margin-left: 10px;
        font-size: 12px;
        color: #909399;
    }
}
</style>
