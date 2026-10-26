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
                    <el-option label="已拒绝" value="rejected" />
                </el-select>
                <el-button @click="getData">搜索</el-button>
            </div>
        </el-row>

        <el-table :data="list" border>
            <el-table-column prop="article_title" label="所属文章" min-width="200" show-overflow-tooltip />
            <el-table-column prop="user" label="评论者" width="100" align="center" />
            <el-table-column prop="content" label="内容" min-width="240" show-overflow-tooltip />
            <el-table-column prop="created_at" label="时间" width="160" align="center" />
            <el-table-column label="状态" width="90" align="center">
                <template #default="{ row }">
                    <el-tag v-if="row.status === 'pending'" type="warning">待审</el-tag>
                    <el-tag v-else-if="row.status === 'approved'" type="success">通过</el-tag>
                    <el-tag v-else type="info">拒绝</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="操作" width="250" align="center">
                <template #default="{ row }">
                    <el-button v-if="row.status === 'pending'" link size="small" type="success"
                        @click="handleStatus(row, 'approved')">通过</el-button>
                    <el-button v-if="row.status === 'pending'" link size="small" type="warning"
                        @click="handleStatus(row, 'rejected')">拒绝</el-button>
                    <el-button link size="small" type="danger" @click="handleDelete(row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>

        <div class="hc-mt hc-clearfix">
            <hc-Pagination v-model:page="dataForm.page" v-model:limit="dataForm.limit" :total="total"
                @current="getData" />
        </div>
    </hc-container>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

//component
import hcPagination from "../../components/hcPagination.vue";

const loading = ref(false)
const total = ref(2)

const dataForm = reactive({
    page: 1,
    limit: 10,
    keyword: '',
    status: ''
})

const list = ref([
    { id: 1, article_title: 'Vue 3 组合式 API', user: '李四', content: '收藏了', created_at: '2025-09-15 10:30', status: 'approved' },
    { id: 2, article_title: 'CSS 瀑布流', user: '王五', content: '请问是 Vue3 吗', created_at: '2025-09-14 08:20', status: 'pending' }
])

function getData() {
    loading.value = true
    setTimeout(() => {
        loading.value = false
    }, 200)
}

function handleStatus(row, status) {
    row.status = status
    ElMessage.success('操作成功')
}

function handleDelete(row) {
    ElMessageBox.confirm('确定删除这条评论吗？', '提示', { type: 'warning' })
        .then(() => ElMessage.success('删除成功'))
        .catch(() => { })
}

getData()
</script>