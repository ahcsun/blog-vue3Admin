<template>
    <hc-container v-loading="loading">
        <!-- 相册信息 -->
        <el-descriptions :column="3" border class="hc-mb">
            <el-descriptions-item label="相册">{{ album.title }}</el-descriptions-item>
            <el-descriptions-item label="照片数">{{ photoList.length }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ album.created_at }}</el-descriptions-item>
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
                    <el-upload
                        class="avatar-uploader"
                        ref="uploadObj"
                        accept=".jpg,.jpeg,.png,.gif"
                        action="none"
                        :limit="1"
                        :show-file-list="false"
                        :auto-upload="false"
                        :on-exceed="handleExceed"
                        :on-change="onPhotoChange"
                        :disabled="!!editing"
                    >
                        <img v-if="form.url" :src="form.url"
                            style="width: 120px; height: 120px; object-fit: cover; border-radius: 4px;" />
                        <i v-else class="el-icon-plus avatar-uploader-icon" />
                        <el-button
                            v-if="form.url && !editing"
                            type="danger"
                            size="small"
                            style="margin-left: 10px;"
                            @click.stop="removePhoto"
                        >移除</el-button>
                        <template #tip>
                            <div class="el-upload__tip">支持 jpg/png/jpeg/gif，不超过 500KB</div>
                        </template>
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
                <el-button type="primary" :loading="submittingRef" @click="handleSave">保存</el-button>
            </template>
        </el-dialog>
    </hc-container>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { albumSer, photoSer, uploadSer } from '@/API/blog/index.js'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const dialogVisible = ref(false)
const editing = ref(null)
const formRef = ref(null)
const uploadObj = ref(null)
const submittingRef = ref(false)
const album = ref({})
const photoList = ref([])
const form = reactive({ id: null, url: '', title: '', taken_at: '', _file: null })
const rules = { taken_at: [{ required: true, message: '请选择拍摄时间', trigger: 'change' }] }

// 文件大小上限 500KB（和后端 multer 保持一致）
const MAX_SIZE_MB = 0.5
const ALLOWED_EXT = ['png', 'gif', 'jpg', 'jpeg']

async function getData() {
    loading.value = true
    try {
        const res = await albumSer._detail(route.params.id)
        album.value = res.data || {}
        photoList.value = res.data?.photos || []
    } finally {
        loading.value = false
    }
}

function openDialog(row) {
    editing.value = row || null
    if (row) {
        Object.assign(form, { id: row.id, url: row.url, title: row.title || '', taken_at: row.taken_at, _file: null })
    } else {
        Object.assign(form, { id: null, url: '', title: '', taken_at: '', _file: null })
    }
    uploadObj.value?.clearFiles()
    dialogVisible.value = true
}

// el-upload 选择文件时的前端校验
function onPhotoChange(file) {
    const fileExt = file.name.replace(/.+\./, '').toLowerCase()
    const isLtMax = file.size / 1024 / 1024 < MAX_SIZE_MB
    const isAllowed = ALLOWED_EXT.includes(fileExt)

    if (!isAllowed) {
        ElMessage({ type: 'warning', message: `不能上传 ${fileExt} 类型的文件` })
        uploadObj.value?.clearFiles()
        return false
    }
    if (!isLtMax) {
        ElMessage({ type: 'warning', message: `上传文件大小不能超过 ${MAX_SIZE_MB * 1024}KB` })
        uploadObj.value?.clearFiles()
        return false
    }

    form.url = file.url
    form._file = file.raw
    return true
}

// 已选 1 个文件时再选新文件，替换旧文件
function handleExceed(files) {
    uploadObj.value?.clearFiles()
    uploadObj.value?.handleStart(files[0])
}

// 移除照片（仅新建时）
function removePhoto() {
    form.url = ''
    form._file = null
    uploadObj.value?.clearFiles()
}

async function handleSave() {
    if (submittingRef.value) return
    formRef.value.validate(async (valid) => {
        if (!valid) return
        submittingRef.value = true
        try {
            if (editing.value) {
                await photoSer._update(form.id, { title: form.title, taken_at: form.taken_at })
            } else {
                if (!form._file) {
                    ElMessage.warning('请选择图片')
                    submittingRef.value = false
                    return
                }
                const fd = new FormData()
                fd.append('file', form._file)
                const up = await uploadSer._uploadImg(fd, 'local')
                await photoSer._create({
                    album_id: route.params.id,
                    url: up.data?.url,
                    title: form.title,
                    taken_at: form.taken_at
                })
            }
            ElMessage.success(editing.value ? '修改成功' : '上传成功')
            dialogVisible.value = false
            getData()
        } catch (e) {
            console.error(e)
        } finally {
            submittingRef.value = false
        }
    })
}

function handleDelete(row) {
    ElMessageBox.confirm('确定删除这张照片吗？', '提示', { type: 'warning' })
        .then(async () => {
            await photoSer._del({ id: row.id })
            ElMessage.success('删除成功')
            getData()
        })
        .catch(() => {})
}

function goBack() { router.push('/blog/album') }

onMounted(getData)
</script>