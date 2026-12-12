<template>
    <hc-container v-loading="loading">
        <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
            <div>
                <label>标题</label>
                <el-input v-model.trim="dataForm.keyword" placeholder="相册标题" class="input hc-mr-15" clearable />
                <el-button @click="getData">搜索</el-button>
            </div>
            <div>
                <el-button v-if="hasPermission('content:create')" type="primary" @click="openDialog()">新建相册</el-button>
            </div>
        </el-row>

        <el-table :data="list" border>
            <el-table-column label="封面" width="100" align="center">
                <template #default="{ row }">
                    <img v-if="row.cover" :src="row.cover" :alt="row.title"
                        style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px; display: block; margin: 0 auto;" />
                    <span v-else class="text-desc">无封面</span>
                </template>
            </el-table-column>
            <el-table-column label="标题" min-width="200">
                <template #default="{ row }">
                    <div>{{ row.title }}</div>
                    <div class="text-desc two-line-ellipsis">{{ row.description }}</div>
                </template>
            </el-table-column>
            <el-table-column prop="photoCount" label="照片数" width="100" align="center" />
            <el-table-column label="创建时间" width="180" align="center">
                <template #default="{ row }">{{util.formatDateTime(row.created_at)}}</template>
            </el-table-column>
            <el-table-column label="操作" width="260" align="center" fixed="right">
                <template #default="{ row }">
                    <el-button v-if="hasPermission('content:update')" size="small" type="primary" @click="handleManagePhotos(row)">管理照片</el-button>
                    <el-button v-if="hasPermission('content:update')" size="small" @click="openDialog(row)">编辑</el-button>
                    <el-button v-if="hasPermission('content:delete')" size="small" type="danger" @click="handleDelete(row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>

        <div class="hc-mt hc-clearfix">
            <hc-Pagination v-model:page="dataForm.page" v-model:limit="dataForm.limit" :total="total"
                @current="getData" />
        </div>

        <el-dialog v-model="dialogVisible" :title="editing ? '编辑相册' : '新建相册'" width="480px">
            <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
                <el-form-item label="标题" prop="title">
                    <el-input v-model="form.title" placeholder="相册标题" />
                </el-form-item>
                <el-form-item label="描述">
                    <el-input v-model="form.description" type="textarea" :rows="3" placeholder="相册描述" maxlength="200" show-word-limit />
                </el-form-item>
                <el-form-item label="封面">
                    <el-upload
                        class="avatar-uploader"
                        ref="uploadObj"
                        accept=".jpg,.jpeg,.png,.gif"
                        action="none"
                        :limit="1"
                        :show-file-list="false"
                        :auto-upload="false"
                        :on-exceed="handleExceed"
                        :on-change="onCoverChange"
                    >
                        <img v-if="form.cover" :src="form.cover" />
                        <el-icon v-else size="28px" class="avatar-uploader-plus"><Plus /></el-icon>
                        <el-icon class="avatar-uploader-del" size="18px" v-if="form.cover" @click.stop="removeCover"><Close /></el-icon>
                        <template #tip>
                            <div class="el-upload__tip">支持 jpg/png/jpeg/gif，不超过 500KB</div>
                        </template>
                    </el-upload>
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
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Close, Plus } from '@element-plus/icons-vue'
import hcPagination from "../../components/hcPagination.vue"
import { albumSer, uploadSer } from '@/API/blog/index.js'
// util
import util from "@/libs/util.js";
import { hasPermission } from "@/store/modules/permission.js";


const router = useRouter()
const loading = ref(false)
const dialogVisible = ref(false)
const editing = ref(null)
const total = ref(0)
const formRef = ref(null)
const uploadObj = ref(null)
const submittingRef = ref(false)
const list = ref([])
const dataForm = reactive({ page: 1, limit: 10, keyword: '' })
const form = reactive({ id: null, title: '', description: '', cover: '', _file: null })
const rules = { title: [{ required: true, message: '请输入相册标题', trigger: 'blur' }] }

// 文件大小上限 500KB（和后端 multer 保持一致）
const MAX_SIZE_MB = 0.5
const ALLOWED_EXT = ['png', 'gif', 'jpg', 'jpeg']

async function getData() {
    loading.value = true
    try {
        const res = await albumSer._getData({ page: dataForm.page, page_size: dataForm.limit, keyword: dataForm.keyword })
        list.value = res.data?.list || []
        total.value = res.data?.meta?.total || 0
    } finally {
        loading.value = false
    }
}

function openDialog(row) {
    editing.value = row || null
    if (row) {
        Object.assign(form, { id: row.id, title: row.title, description: row.description || '', cover: row.cover || '', _file: null })
    } else {
        Object.assign(form, { id: null, title: '', description: '', cover: '', _file: null })
    }
    // 清掉 el-upload 内部的旧文件，避免下次打开时残留
    uploadObj.value?.clearFiles()
    dialogVisible.value = true
}

// el-upload 选择文件时的前端校验
function onCoverChange(file) {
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
    // 校验通过才赋值，校验失败不赋值，避免闪烁
    form.cover = URL.createObjectURL(file.raw)
    form._file = file.raw
    return true
}

// 已选 超出限制 1 个文件时再选新文件，替换旧文件
function handleExceed(files) {
    uploadObj.value?.clearFiles()
    uploadObj.value?.handleStart(files[0])
}

// 移除封面
function removeCover() {
    form.cover = ''
    form._file = null
    uploadObj.value?.clearFiles()
}

async function handleSave() {
    if (submittingRef.value) return
    formRef.value.validate(async (valid) => {
        if (!valid) return
        submittingRef.value = true
        try {
            let coverUrl = form.cover
            if (form._file) {
                const fd = new FormData()
                fd.append('file', form._file)
                const res = await uploadSer._uploadImg(fd, 'local')
                coverUrl = res.data?.url || coverUrl
            }
            if (editing.value) {
                await albumSer._update(form.id, { title: form.title, description: form.description, cover: coverUrl })
            } else {
                await albumSer._create({ title: form.title, description: form.description, cover: coverUrl })
            }
            ElMessage.success(editing.value ? '修改成功' : '创建成功')
            dialogVisible.value = false
            getData()
        } catch (e) {
            console.error(e)
        } finally {
            submittingRef.value = false
        }
    })
}

function handleManagePhotos(row) {
    router.push({ name: "blog-album-addOrEdit", params: { id: String(row.id) } })
}

function handleDelete(row) {
    if (row.photoCount > 0) {
        ElMessage.warning(`该相册还有 ${row.photoCount} 张照片，请先清空照片再删除`)
        return
    }
    ElMessageBox.confirm(`确定删除相册「${row.title}」吗？`, '提示', { type: 'warning' })
        .then(async () => {
            await albumSer._del({ id: row.id })
            ElMessage.success('删除成功')
            getData()
        })
        .catch(() => {})
}

getData();
</script>