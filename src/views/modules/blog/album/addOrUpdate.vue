<template>
    <hc-container v-loading="loading">
        <!-- 相册信息 -->
        <el-descriptions :column="3" border class="hc-mb">
            <el-descriptions-item label="相册">{{ album.title }}</el-descriptions-item>
            <el-descriptions-item label="照片数">{{ photoList.length }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ album.createTime }}</el-descriptions-item>
            <el-descriptions-item label="描述" :span="3">{{ album.description || '—' }}</el-descriptions-item>
        </el-descriptions>

        <!-- 工具栏 -->
        <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
            <div>
                <el-button @click="goBack">返回相册列表</el-button>
            </div>
            <div>
                <el-button type="primary" @click="openDialog()">上传照片</el-button>
            </div>
        </el-row>

        <!-- 照片表格 -->
        <el-table :data="photoList" border>
            <el-table-column label="预览" width="110" align="center">
                <template #default="{ row }">
                    <img :src="row.url" :alt="row.title"
                        style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px; display: block; margin: 0 auto;" />
                </template>
            </el-table-column>
            <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
            <el-table-column prop="taken_at" label="拍摄时间" width="180" align="center" />
            <el-table-column label="操作" width="180" align="center" fixed="right">
                <template #default="{ row }">
                    <el-button size="small" type="primary" @click="openDialog(row)">编辑</el-button>
                    <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>

        <!-- 新增/编辑照片 -->
        <el-dialog v-model="dialogVisible" :title="editing ? '编辑照片' : '上传照片'" width="480px">
            <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
                <el-form-item label="图片">
                    <el-upload class="avatar-uploader" accept=".jpg,.jpeg,.png" action="none" :limit="1"
                        :show-file-list="false" :auto-upload="false" :on-change="onPhotoChange">
                        <img v-if="form.url" :src="form.url"
                            style="width: 120px; height: 120px; object-fit: cover; border-radius: 4px;" />
                        <i v-else class="el-icon-plus avatar-uploader-icon" />
                    </el-upload>
                </el-form-item>
                <el-form-item label="标题">
                    <el-input v-model="form.title" placeholder="照片标题" />
                </el-form-item>
                <el-form-item label="拍摄时间" prop="taken_at">
                    <el-date-picker v-model="form.taken_at" type="datetime" placeholder="选择拍摄时间"
                        value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%;" />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleSave">保存</el-button>
            </template>
        </el-dialog>
    </hc-container>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const dialogVisible = ref(false)
const editing = ref(null)
const formRef = ref(null)

const album = ref({
    id: route.params.id,
    title: '2025 春季出行',
    description: '记录春天里那些温柔的光',
    createTime: '2025-03-15'
})

const photoList = ref([])

const form = reactive({
    id: null,
    url: '',
    title: '',
    taken_at: ''
})

const rules = {
    taken_at: [{ required: true, message: '请选择拍摄时间', trigger: 'change' }]
}

// 静态数据，接口通后换成 /api/album/detail/:id
function getData() {
    loading.value = true
    setTimeout(() => {
        photoList.value = [
            { id: 1, url: 'https://gips1.baidu.com/it/u=3860686688,4131724238&fm=3074&app=3074&f=PNG', title: '晨光里的街道', taken_at: '2025-09-15 08:30:00' },
            { id: 2, url: 'https://img0.baidu.com/it/u=414329699,248928823&fm=253&fmt=auto&app=120&f=JPEG', title: '咖啡与书', taken_at: '2025-09-15 10:15:00' },
            { id: 3, url: 'https://q2.itc.cn/q_70/images03/20240917/abc0ff7c1ba74fc6999ad026fe2e33c0.png', title: '午后的猫', taken_at: '2025-09-15 14:20:00' },
            { id: 4, url: 'https://gips1.baidu.com/it/u=3860686688,4131724238&fm=3074&app=3074&f=PNG', title: '窗外的绿', taken_at: '2025-09-15 16:45:00' }
        ]
        loading.value = false
    }, 200)
}

function openDialog(row) {
    editing.value = row || null
    if (row) {
        Object.assign(form, row)
    } else {
        Object.assign(form, { id: null, url: '', title: '', taken_at: '' })
    }
    dialogVisible.value = true
}

function onPhotoChange(file) {
    // TODO: 换成真实上传接口
    form.url = file.url || URL.createObjectURL(file.raw)
}

function handleSave() {
    formRef.value.validate((valid) => {
        if (!valid) return
        // TODO: 调创建/更新接口
        ElMessage.success(editing.value ? '修改成功' : '上传成功')
        dialogVisible.value = false
        getData()
    })
}

function handleDelete(row) {
    ElMessageBox.confirm(`确定删除「${row.title || '这张照片'}」吗？`, '提示', { type: 'warning' })
        .then(() => {
            ElMessage.success('删除成功')
            getData()
        })
        .catch(() => { })
}

function goBack() {
    router.push('/blog/album')
}

onMounted(getData)
</script>

<style scoped>
.el-icon-plus {
    font-size: 24px;
    line-height: 120px;
    width: 120px;
    height: 120px;
    text-align: center;
    border: 1px dashed #d9d9d9;
    border-radius: 4px;
    display: inline-block;
    color: #8c939d;
    cursor: pointer;
}
</style>