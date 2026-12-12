<template>
  <hc-container v-loading="loading">
    <!-- 相册信息 -->
    <el-descriptions :column="3" border class="hc-mb">
      <el-descriptions-item label="相册">{{ album.title }}</el-descriptions-item>
      <el-descriptions-item label="照片组数">{{ groups.length }}</el-descriptions-item>
      <el-descriptions-item label="照片总数">{{ totalPhotos }}</el-descriptions-item>
      <el-descriptions-item label="描述" :span="3">{{ album.description || '—' }}</el-descriptions-item>
    </el-descriptions>
    <!-- 工具栏 -->
    <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
      <div><el-button @click="goBack">返回相册列表</el-button></div>
      <div><el-button type="primary" @click="openUploadDialog()">批量上传照片</el-button></div>
    </el-row>

    <!-- 照片组列表 -->
    <el-table :data="groups" border>
      <el-table-column label="预览" width="120" align="center">
        <template #default="{ row }">
          <img v-if="row.photos && row.photos[0]" :src="row.photos[0].url" alt="预览"
            style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;" />
          <span v-else class="text-desc">无照片</span>
        </template>
      </el-table-column>
      <el-table-column label="组标题" min-width="160" show-overflow-tooltip>
        <template #default="{ row }">{{ row.title || '未命名' }}</template>
      </el-table-column>
      <el-table-column label="上传时间" width="180" align="center">
        <template #default="{ row }">{{ util.formatDateTime(row.upload_time) }}</template>
      </el-table-column>
      <el-table-column label="照片总数" width="100" align="center">
        <template #default="{ row }">{{ row.photos ? row.photos.length : 0 }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="320">
        <template #default="{ row }">
          <el-button size="small" type="primary" @click="viewGroup(row)">查看照片</el-button>
          <el-button size="small" type="warning" @click="editGroup(row)">编辑组</el-button>
          <el-button size="small" type="danger" @click="deleteGroup(row)">删除组</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 批量上传弹窗 -->
    <el-dialog v-model="uploadDialogVisible" title="批量上传照片" width="900px">
      <el-form ref="formRef" :model="form" label-width="100px">
        <el-form-item label="图片">
          <el-upload
            ref="uploadObj"
            v-model:file-list="fileList"
            list-type="picture-card"
            accept=".jpg,.jpeg,.png,.gif"
            action="none"
            :limit="20"
            :auto-upload="false"
            :multiple="true"
            :on-exceed="handleExceed"
            :on-change="onPhotoChange"
            :on-remove="removePhoto"
            :on-preview="handlePictureCardPreview"
          >
            <el-icon><Plus /></el-icon>
            <template #tip>
              <div class="el-upload__tip">支持 jpg/png/jpeg/gif，单张不超过 5MB，一次最多 20 张</div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="组标题">
          <el-input v-model="form.title" placeholder="组标题（可选，如「杭州旅行」）" />
        </el-form-item>
        <el-form-item label="上传时间">
          <el-date-picker v-model="form.upload_time" type="datetime" placeholder="默认当前时间"
            value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%;" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submittingRef" @click="handleSave">上传</el-button>
      </template>
    </el-dialog>

    <!-- 查看组内照片弹窗 -->
    <el-dialog v-model="viewDialogVisible" :title="`照片组 - ${viewGroupData.title || '未命名'}`" width="1000px">
      <div class="photo-view">
        <div class="photo-view__grid">
          <div v-for="photo in viewGroupData.photos" :key="photo.id" class="photo-card">
            <img class="photo-card__img" :src="photo.url" alt="照片" @click="previewSingle(photo)" />
            <div class="photo-card__time">
              拍摄时间：{{ util.formatDateTime(photo.taken_at) || '未设置' }}
            </div>
            <div class="photo-card__actions">
              <el-button size="small" type="primary" @click="editPhoto(photo)">改拍摄时间</el-button>
              <el-button size="small" type="danger" @click="deletePhoto(photo)">删除</el-button>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 单张照片预览 -->
    <el-dialog v-model="previewVisible" title="照片预览" width="70%">
      <div class="photo-preview">
        <img class="photo-preview__img" :src="previewUrl" alt="预览" />
      </div>
    </el-dialog>
  </hc-container>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { albumSer, photoGroupSer, photoSer, uploadSer } from '@/API/blog/index.js'
// util
import util from "@/libs/util.js";

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const album = ref({})
const groups = ref([])

// 上传弹窗
const uploadDialogVisible = ref(false)
const uploadObj = ref(null)
const submittingRef = ref(false)
const fileList = ref([])
const form = reactive({ title: '', upload_time: '' })

// 查看组弹窗
const viewDialogVisible = ref(false)
const viewGroupData = ref({ photos: [] })

// 预览
const previewVisible = ref(false)
const previewUrl = ref('')

const MAX_SIZE_MB = 5
const ALLOWED_EXT = ['png', 'gif', 'jpg', 'jpeg']

const totalPhotos = computed(() => groups.value.reduce((sum, g) => sum + (g.photos?.length || 0), 0))

async function getData() {
  loading.value = true
  try {
    const res = await albumSer._detail(route.params.id)
    album.value = res.data || {}
    groups.value = res.data?.groups || []
  } finally {
    loading.value = false
  }
}

function openUploadDialog() {
  form.title = ''
  form.upload_time = ''
  fileList.value = []
  uploadObj.value?.clearFiles()
  uploadDialogVisible.value = true
}

function onPhotoChange(file) {
  const fileExt = file.name.replace(/.+\./, '').toLowerCase()
  const isLtMax = file.size / 1024 / 1024 < MAX_SIZE_MB
  const isAllowed = ALLOWED_EXT.includes(fileExt)
  if (!isAllowed) {
    ElMessage.warning(`不能上传 ${fileExt} 类型的文件`)
    fileList.value = fileList.value.filter(f => f.uid !== file.uid)
    return false
  }
  if (!isLtMax) {
    ElMessage.warning(`单张图片不能超过 ${MAX_SIZE_MB}MB`)
    fileList.value = fileList.value.filter(f => f.uid !== file.uid)
    return false
  }
  return true
}

function handleExceed() {
  ElMessage.warning('一次最多上传 20 张照片')
}

function removePhoto(file) {
  if (file.url && file.url.startsWith('blob:')) {
    try { URL.revokeObjectURL(file.url) } catch (e) { /* ignore */ }
  }
}

function handlePictureCardPreview(uploadFile) {
  previewUrl.value = uploadFile.url
  previewVisible.value = true
}

// 批量上传：1 次 upload + 1 次 group/create
async function handleSave() {
  if (submittingRef.value) return
  const files = fileList.value.filter(f => f.raw)
  if (!files.length) {
    ElMessage.warning('请至少选择一张图片')
    return
  }
  submittingRef.value = true
  try {
    // 1. 批量上传文件
    const fd = new FormData()
    files.forEach(f => fd.append('files', f.raw))
    const upRes = await uploadSer._uploadBatch(fd, 'local')
    const uploaded = upRes.data || []
    const urls = uploaded.filter(r => r.success).map(r => r.url)
    const failCount = uploaded.filter(r => !r.success).length

    if (!urls.length) {
      ElMessage.error('所有文件上传失败')
      submittingRef.value = false
      return
    }

    // 2. 一次请求创建组 + 批量插入照片
    await photoGroupSer._create({
      album_id: route.params.id,
      urls,
      title: form.title || null,
      upload_time: form.upload_time || null
    })

    ElMessage.success(`上传完成：成功 ${urls.length} 张${failCount ? `，失败 ${failCount} 张` : ''}`)
    uploadDialogVisible.value = false
    fileList.value = []
    getData()
  } catch (e) {
    console.error(e)
    ElMessage.error('上传失败')
  } finally {
    submittingRef.value = false
  }
}

function viewGroup(group) {
  viewGroupData.value = group
  viewDialogVisible.value = true
}

// 编辑组：1 次接口改标题和上传时间
async function editGroup(group) {
  try {
    const { value: formData } = await ElMessageBox.prompt('', '编辑组', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputValue: group.title || '',
      inputPlaceholder: '组标题',
      inputPattern: /^.{0,100}$/,
      inputErrorMessage: '标题不超过100字',
    })
    const { value: uploadTime } = await ElMessageBox.prompt('请输入上传时间', '编辑上传时间', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputValue: util.formatDateTime(group.upload_time),
      inputPattern: /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})?$/,
      inputErrorMessage: '格式：YYYY-MM-DD HH:mm:ss，或留空',
    })
    await photoGroupSer._update(group.id, {
      title: formData || null,
      upload_time: uploadTime || null
    })
    ElMessage.success('修改成功')
    getData()
  } catch (e) {
    if (e !== 'cancel') console.error(e)
  }
}

// 删除组：级联删照片
function deleteGroup(group) {
  ElMessageBox.confirm(`确定删除组「${group.title || '未命名'}」及其 ${group.photos?.length || 0} 张照片吗？`, '提示', { type: 'warning' })
    .then(async () => {
      await photoGroupSer._del(group.id)
      ElMessage.success('删除成功')
      getData()
    })
    .catch(() => {})
}

// 编辑单张照片的拍摄时间
function editPhoto(photo) {
  ElMessageBox.prompt('请输入拍摄时间', '编辑拍摄时间', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputValue: util.formatDateTime(photo.taken_at),
    inputPattern: /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})?$/,
    inputErrorMessage: '格式：YYYY-MM-DD HH:mm:ss，或留空',
  }).then(async ({ value }) => {
    await photoSer._update(photo.id, { taken_at: value || null })
    ElMessage.success('修改成功')
    getData()
  }).catch(() => {})
}

function deletePhoto(photo) {
  ElMessageBox.confirm('确定删除这张照片吗？', '提示', { type: 'warning' })
    .then(async () => {
      await photoSer._del({ id: photo.id })
      ElMessage.success('删除成功')
      getData()
    })
    .catch((error) => { console.log(error) })
}

function previewSingle(photo) {
  previewUrl.value = photo.url
  previewVisible.value = true
}

function goBack() { router.push('/blog/album') }

onBeforeUnmount(() => {
  fileList.value.forEach(file => {
    if (file.url && file.url.startsWith('blob:')) {
      try { URL.revokeObjectURL(file.url) } catch (e) { /* ignore */ }
    }
  })
})

onMounted(getData)
</script>

<style lang="scss" scoped>
.photo-view {
  max-height: 600px;
  overflow-y: auto;

  &__grid {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
  }
}

.photo-card {
  width: 150px;
  padding: 8px;
  border: 1px solid #ebeef5;
  border-radius: 4px;

  &__img {
    width: 134px;
    height: 134px;
    object-fit: cover;
    border-radius: 4px;
    cursor: pointer;
  }

  &__time {
    margin-top: 4px;
    font-size: 12px;
    color: #909399;
    text-align: center;
  }

  &__actions {
    display: flex;
    justify-content: center;
    gap: 4px;
    margin-top: 6px;
  }
}

.photo-preview {
  overflow-x: auto;

  &__img {
    max-width: 100%;
  }
}
</style>
