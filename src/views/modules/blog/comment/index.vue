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

        <el-table :data="list" border>
            <el-table-column prop="article.title" label="所属文章" min-width="200" show-overflow-tooltip />
            <el-table-column prop="user_info.username" label="评论者" width="120" align="center" />
            <el-table-column prop="content" label="内容" min-width="240" show-overflow-tooltip />
            <el-table-column prop="created_at" label="时间" width="160" align="center" />
            <el-table-column label="状态" width="90" align="center">
                <template #default="{ row }">
                    <el-tag v-if="row.status === 'pending'" type="warning">待审</el-tag>
                    <el-tag v-else-if="row.status === 'approved'" type="success">通过</el-tag>
                    <el-tag v-else type="info">垃圾</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="操作" width="250" fixed="right">
                <template #default="{ row }">
                    <el-button v-if="row.status === 'pending'" link size="small" type="success"
                        @click="handleStatus(row, 'approved')">通过</el-button>
                    <el-button v-if="row.status === 'pending'" link size="small" type="warning"
                        @click="handleStatus(row, 'spam')">标记垃圾</el-button>
                    <el-button link size="small" type="danger" @click="handleDelete(row)">删除</el-button>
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import hcPagination from "../../components/hcPagination.vue"
import { commentSer } from '@/API/blog/index.js'

const loading = ref(false)
const total = ref(0)
const list = ref([])
const dataForm = reactive({ page: 1, limit: 10, keyword: '', status: '' })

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