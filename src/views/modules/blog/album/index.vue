<template>
    <hc-container v-loading="loading">
        <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
            <div>
                <label>标题</label>
                <el-input v-model.trim="dataForm.keyword" placeholder="相册标题" class="input hc-mr-15" clearable />
                <el-button @click="getData">搜索</el-button>
            </div>
            <div>
                <el-button type="primary" @click="openDialog()">新建相册</el-button>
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
            <el-table-column prop="createTime" label="创建时间" width="160" align="center" />
            <el-table-column label="操作" width="260" align="center" fixed="right">
                <template #default="{ row }">
                    <el-button size="small" type="primary" @click="handleManagePhotos(row)">管理照片</el-button>
                    <el-button size="small" @click="openDialog(row)">编辑</el-button>
                    <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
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
                    <el-input v-model="form.description" type="textarea" :rows="3" placeholder="相册描述" maxlength="200"
                        show-word-limit />
                </el-form-item>
                <el-form-item label="封面">
                    <el-upload class="avatar-uploader" accept=".jpg,.jpeg,.png" action="none" :limit="1"
                        :show-file-list="false" :auto-upload="false" :on-change="onCoverChange">
                        <img v-if="form.cover" :src="form.cover"
                            style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;" />
                        <i v-else class="el-icon-plus avatar-uploader-icon" />
                        <template #tip>
                            <div class="el-upload__tip">支持 jpg/png/jpeg，不超过 500KB</div>
                        </template>
                    </el-upload>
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
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
//component
import hcPagination from "../../components/hcPagination.vue";

const router = useRouter()

const loading = ref(false)
const dialogVisible = ref(false)
const editing = ref(null)
const total = ref(3)
const formRef = ref(null)

const dataForm = reactive({
    page: 1,
    limit: 10,
    keyword: ''
})

const form = reactive({
    id: null,
    title: '',
    description: '',
    cover: ''
})

const rules = {
    title: [{ required: true, message: '请输入相册标题', trigger: 'blur' }]
}

// 静态数据，接口通后换成 /api/album/list
const list = ref([
    {
        id: 1,
        title: '2025 春季出行',
        description: '记录春天里那些温柔的光',
        cover: 'https://gips1.baidu.com/it/u=3860686688,4131724238&fm=3074&app=3074&f=PNG',
        photoCount: 15,
        createTime: '2025-03-15'
    },
    {
        id: 2,
        title: '山间清晨',
        description: '一次说走就走的露营',
        cover: 'https://q2.itc.cn/q_70/images03/20240917/abc0ff7c1ba74fc6999ad026fe2e33c0.png',
        photoCount: 6,
        createTime: '2025-08-25'
    },
    {
        id: 3,
        title: '城市夜景',
        description: '夜灯初上的街道',
        cover: '',
        photoCount: 0,
        createTime: '2025-09-01'
    }
])

function getData() {
    loading.value = true
    setTimeout(() => {
        loading.value = false
    }, 200)
}

function openDialog(row) {
    editing.value = row || null
    if (row) {
        Object.assign(form, row)
    } else {
        Object.assign(form, { id: null, title: '', description: '', cover: '' })
    }
    dialogVisible.value = true
}

function onCoverChange(file) {
    // TODO: 换成真实上传接口
    form.cover = file.url || URL.createObjectURL(file.raw)
}

function handleSave() {
    formRef.value.validate((valid) => {
        if (!valid) return
        // TODO: 调创建/更新接口
        ElMessage.success(editing.value ? '修改成功' : '创建成功')
        dialogVisible.value = false
        getData()
    })
}

function handleManagePhotos(row) {
    router.push({
        name: "blog-album-addOrEdit",
        params: {
            id: String(row.id) || null,
        },
    });
}

function handleDelete(row) {
    if (row.photoCount > 0) {
        ElMessage.warning(`该相册还有 ${row.photoCount} 张照片，请先清空照片再删除`)
        return
    }
    ElMessageBox.confirm(`确定删除相册「${row.title}」吗？`, '提示', { type: 'warning' })
        .then(() => {
            ElMessage.success('删除成功')
            getData()
        })
        .catch(() => { })
}

getData()
</script>