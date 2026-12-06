<template>
  <hc-container v-loading="loading">
    <!-- 相册信息 -->
    <el-descriptions :column="3" border class="hc-mb">
      <el-descriptions-item label="相册">{{ album.title }}</el-descriptions-item>
      <el-descriptions-item label="照片组数">{{ photoGroups.length }}</el-descriptions-item>
      <el-descriptions-item label="照片总数">{{ photoList.length }}</el-descriptions-item>
      <el-descriptions-item label="描述" :span="3">{{ album.description || '—' }}</el-descriptions-item>
    </el-descriptions>

    <!-- 工具栏 -->
    <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
      <div>
        <el-button @click="goBack">返回相册列表</el-button>
      </div>
      <div>
        <el-button type="primary" @click="openUploadDialog()">上传照片</el-button>
      </div>
    </el-row>

    <!-- 照片组列表（按拍摄时间分组，每组一行） -->
    <el-table :data="photoGroups" border>
      <el-table-column label="预览" width="120" align="center">
        <template #default="{ row }">
          <img v-if="row.photos[0]" :src="row.photos[0].url" alt="预览"
            style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;" />
          <span v-else class="text-desc">无照片</span>
        </template>
      </el-table-column>
      <el-table-column prop="taken_at_display" label="拍摄时间" width="200" align="center" />
      <el-table-column prop="photo_count" label="照片总数" width="120" align="center" />
      <el-table-column label="操作" width="260" align="center" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="primary" @click="viewGroup(row)">查看</el-button>
          <el-button size="small" type="warning" @click="editGroup(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteGroup(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 上传弹窗（批量） -->
    <el-dialog v-model="uploadDialogVisible" title="批量上传照片" width="900px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="图片" style="max-height: 360px; overflow-y: auto;">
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
        <el-form-item label="标题">
          <el-input v-model="form.title" placeholder="照片标题（批量上传时共享）" />
        </el-form-item>
        <el-form-item label="拍摄时间" prop="taken_at">
          <el-date-picker v-model="form.taken_at" type="datetime" placeholder="选择拍摄时间"
            value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%;" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submittingRef" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看组内照片弹窗 -->
    <el-dialog v-model="viewDialogVisible" :title="`照片组 - ${viewGroupData.taken_at_display || ''}`" width="900px">
      <div style="display: flex; flex-wrap: wrap; gap: 10px; max-height: 500px; overflow-y: auto;">
        <div v-for="photo in viewGroupData.photos" :key="photo.id"
          style="width: 120px; text-align: center;">
          <img :src="photo.url" alt="照片"
            style="width: 120px; height: 120px; object-fit: cover; border-radius: 4px; cursor: pointer;"
            @click="previewSingle(photo)" />
          <div style="font-size: 12px; color: #909399; margin-top: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            {{ photo.title || '未命名' }}
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 预览单张弹窗 -->
    <el-dialog v-model="previewVisible" title="照片预览" width="70%">
      <div style="overflow-x: auto;">
        <img style="max-width: 100%;" :src="previewUrl" alt="预览" />
      </div>
    </el-dialog>
  </hc-container>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { albumSer, photoSer, uploadSer } from '@/API/blog/index.js'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const album = ref({})
const photoList = ref([])

// 上传弹窗
const uploadDialogVisible = ref(false)
const formRef = ref(null)
const uploadObj = ref(null)
const submittingRef = ref(false)
const fileList = ref([])
const form = reactive({ title: '', taken_at: '' })
const rules = { taken_at: [{ required: true, message: '请选择拍摄时间', trigger: 'change' }] }

// 查看组弹窗
const viewDialogVisible = ref(false)
const viewGroupData = ref({ photos: [] })

// 预览单张
const previewVisible = ref(false)
const previewUrl = ref('')

const MAX_SIZE_MB = 5
const ALLOWED_EXT = ['png', 'gif', 'jpg', 'jpeg']

// 照片按拍摄时间分组
const photoGroups = computed(() => {
  const map = new Map()
  photoList.value.forEach(p => {
    const key = p.taken_at || '__unset__'
    if (!map.has(key)) {
      map.set(key, { taken_at: p.taken_at, taken_at_display: formatDate(p.taken_at), photos: [] })
    }
    map.get(key).photos.push(p)
  })
  const groups = Array.from(map.values())
  groups.forEach(g => { g.photo_count = g.photos.length })
  return groups.sort((a, b) => {
    if (!a.taken_at) return 1
    if (!b.taken_at) return -1
    return new Date(b.taken_at) - new Date(a.taken_at)
  })
})

function formatDate(dateStr) {
  if (!dateStr) return '未设置'
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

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

function openUploadDialog() {
  form.title = ''
  form.taken_at = ''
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

// 批量保存：1 次上传 + 1 次创建
async function handleSave() {
  if (submittingRef.value) return
  formRef.value.validate(async (valid) => {
    if (!valid) return
    const files = fileList.value.filter(f => f.raw)
    if (!files.length) {
      ElMessage.warning('请至少选择一张图片')
      return
    }
    submittingRef.value = true
    try {
      // 1. 批量上传：一次请求带多个文件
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

      // 2. 批量创建：一次请求插入多条记录
      await photoSer._batchCreate({
        album_id: route.params.id,
        urls,
        title: form.title || null,
        taken_at: form.taken_at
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
  })
}

// 查看组
function viewGroup(group) {
  viewGroupData.value = group
  viewDialogVisible.value = true
}

// 编辑组：把组内所有照片的 taken_at 改成新值
function editGroup(group) {
  ElMessageBox.prompt('请输入新的拍摄时间', '编辑拍摄时间', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputValue: group.taken_at ? new Date(group.taken_at).toISOString().slice(0, 19).replace('T', ' ') : '',
    inputPattern: /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/,
    inputErrorMessage: '格式：YYYY-MM-DD HH:mm:ss'
  }).then(async ({ value }) => {
    try {
      for (const p of group.photos) {
        await photoSer._update(p.id, { taken_at: value })
      }
      ElMessage.success('修改成功')
      getData()
    } catch (e) {
      console.error(e)
    }
  }).catch(() => {})
}

// 删除整组：批量删除
function deleteGroup(group) {
  if (!group.photos.length) return
  ElMessageBox.confirm(`确定删除该组下所有 ${group.photos.length} 张照片吗？`, '提示', { type: 'warning' })
    .then(async () => {
      const ids = group.photos.map(p => p.id)
      await photoSer._batchDelete({ ids })
      ElMessage.success('删除成功')
      getData()
    })
    .catch(() => {})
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