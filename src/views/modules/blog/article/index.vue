<template>
    <hc-container v-loading="loading">
        <!-- 表单查询 筛选 -->
        <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
            <div>
                <label>分类</label>
                <el-tree-select class="hc-mr-15" v-model="dataForm.category_id" :data="categoryTree" :props="{ value: 'id', label: 'name', children: 'children' }" placeholder="请选择分类" clearable />
                <label>状态</label>
                <el-select class="hc-mr-15" v-model="dataForm.status" placeholder="请选择状态" clearable>
                    <el-option v-for="status in statusOptions" :key="status.value" :label="status.label" :value="status.value" />
                </el-select>
                <label>关键词</label>
                <el-input v-model.trim="dataForm.keyword" placeholder="请输入标题或简介关键词" class="input hc-mr-15" clearable />
                <el-button @click="getData">搜索</el-button>
            </div>
            <div>
                <el-button v-if="hasPermission('content:create')" type="primary" @click="addOrUpdateByRouter()">新增</el-button>
            </div>
        </el-row>
        <!-- 批量操作栏 -->
        <el-row class="hc-mb-10 border-1" v-if="selectedArticles.length > 0">
            <el-alert :title="`已选择 ${selectedArticles.length} 篇文章`" type="info" :closable="false" show-icon>
                <template #default>
                   批量操作需要拥有相关操作权限，并且要符合对应的文章状态。
                </template>
            </el-alert>
            <div class="hc-ml-10">
                <el-button class="hc-mb-10 hc-mt-10" type="primary" size="small" @click="handleBatchSubmit" v-if="canBatchSubmit">批量提交审核</el-button>
                <el-button class="hc-mb-10 hc-mt-10" type="primary" size="small" @click="handleBatchPublish" v-if="canBatchPublish">批量发布</el-button>
                <el-button class="hc-mb-10 hc-mt-10" size="small" @click="handleBatchDelete" v-if="canBatchDelete">批量删除</el-button>
            </div>
        </el-row>
        <!-- 表格 显示 -->
        <el-table :header-cell-style="headercellStyle" :data="tableDataRef" border @selection-change="handleSelectionChange">
            <el-table-column type="selection" align="center"/>
            <el-table-column label="ID" width="80" align="center" prop="id" />
            <el-table-column label="标题" min-width="300" prop="title" >
              <template #default="{ row }">
                <ul class="title-content">
                  <li class="text">{{ row.title }}</li>
                  <li class="desc two-line-ellipsis">{{ row.description }}</li>
                </ul>
              </template>
            </el-table-column>
            <el-table-column label="分类" min-width="100" align="center" prop="category.name"/>
            <el-table-column label="状态" align="center" min-width="100">
                <template #default="{ row }">
                    <el-tag :type="getStatusConfig(row.status).type">{{ getStatusConfig(row.status).text }}</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="作者" min-width="100" align="center" prop="author.username" />
            <el-table-column label="浏览" min-width="80" align="center" prop="browse_num" />
            <el-table-column label="点赞" min-width="80" align="center" prop="favorite_num" />
            <el-table-column label="发布时间" min-width="150" align="center">
                 <template #default="{ row }">{{util.formatDateTime(row.published_at) || '0000:00:00 00:00:00'}}</template>
            </el-table-column>
            <el-table-column label="封面图" width="200" align="center">
                <template #default="{ row }">
                    <img v-if="row.img_url" :src="row.img_url" width="50" height="50" :alt="row.title" />
                    <img v-else src="../../image/darkblue@2x.png" width="50" height="50"/>
                </template>
            </el-table-column>
            <el-table-column fixed="right" width="292" label="操作">
                <template #default="{ row }">
                    <el-button size="small" v-if="hasPermission('content:read')" @click="handleViewArticle(row)" type="primary" plain>查看</el-button>
                    <el-button size="small" v-if="canEditArticle(row)" type="primary" @click="addOrUpdateByRouter(row)">编辑</el-button>
                    <icon-button size="small" v-if="canDeleteArticle(row)" @confirm="tableUtilRef.deleteHandle(row.id)" />
                    <!-- 状态流转操作 -->
                    <el-dropdown size="small" @command="(command) => handleStatusChange(row, command)" v-if="getAvailableActions(row).length > 0">
                        <el-button style="margin-left: 12px;" type="primary" size="small">状态操作<el-icon><arrow-down /></el-icon></el-button>
                        <template #dropdown>
                            <el-dropdown-menu>
                                <el-dropdown-item v-for="action in getAvailableActions(row)" :key="action.command" :command="action.command" :divided="action.divided">
                                    {{ action.label }}
                                </el-dropdown-item>
                            </el-dropdown-menu>
                        </template>
                    </el-dropdown>
                </template>
            </el-table-column>
        </el-table>
       <!-- 分页 -->
        <div class="hc-mt hc-clearfix">
            <hc-Pagination
              v-model:page="dataForm.page"
              v-model:limit="dataForm.limit"
              :total="totalRef"
              @current="getData"
            />
        </div>
        <!-- 审核弹窗 -->
        <ReviewDialog v-if="addOrUpdateVisible" ref="addOrUpdateRef" @closeDrawer="getData" />

        <!-- 只读查看，不跳路由，避免布局/菜单状态丢失 -->
        <el-dialog v-model="viewDialogVisible" title="查看文章" width="70%" destroy-on-close>
            <div class="article-view">
                <div class="article-view__title">{{ viewArticle.title || '-' }}</div>
                <div class="article-view__meta">
                    <el-tag :type="getStatusConfig(viewArticle.status).type">
                        {{ getStatusConfig(viewArticle.status).text }}
                    </el-tag>
                    <span>分类：{{ viewArticle.category_info?.name || '-' }}</span>
                    <span>作者：{{ viewArticle.user_info?.username || '-' }}</span>
                    <span>发布时间：{{ util.formatDateTime(viewArticle.published_at) || '-' }}</span>
                </div>
                <el-alert
                    v-if="viewArticle.review_comment"
                    class="hc-mb"
                    type="warning"
                    show-icon
                    :closable="false"
                    title="审核意见"
                    :description="viewArticle.review_comment"
                />
                <div class="article-view__content" v-text="viewArticle.content || ''"></div>
            </div>
        </el-dialog>
    </hc-container>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue';
//component
import hcPagination from "../../components/hcPagination.vue";
import iconButton from "../../components/iconButton.vue";
import ReviewDialog from "./popup/ReviewDialog.vue";
//table.js
import TableUtilRef from "@/libs/table.js";
//service
import { categorySer, articleSer } from "@/API/blog/index.js";
// util
import util from "@/libs/util.js";
// store
import { userState } from "@/store/modules/user";
import { hasPermission } from "@/store/modules/permission.js";
// router
const router = useRouter();

// ==================== 配置定义 ====================
// 文章状态定义
const ARTICLE_STATUS = {
    DRAFT: 'draft',
    PENDING: 'pending',
    REVIEWING: 'reviewing',
    PUBLISHED: 'published',
    REJECTED: 'rejected'
}

// 状态显示配置
const STATUS_CONFIG = {
    [ARTICLE_STATUS.DRAFT]: { text: '草稿', type: 'info' },
    [ARTICLE_STATUS.PENDING]: { text: '待审核', type: 'warning' },
    [ARTICLE_STATUS.REVIEWING]: { text: '审核中', type: '' },
    [ARTICLE_STATUS.PUBLISHED]: { text: '已发布', type: 'success' },
    [ARTICLE_STATUS.REJECTED]: { text: '已驳回', type: 'danger' }
}

// 状态操作配置
const STATUS_ACTIONS = {
    submit: { label: '提交审核', command: 'submit' },
    withdraw: { label: '撤回审核', command: 'withdraw' },
    start_review: { label: '开始审核', command: 'start_review' },
    approve: { label: '审核通过', command: 'approve' },
    reject: { label: '审核驳回', command: 'reject' },
    publish: { label: '直接发布', command: 'publish' },
    unpublish: { label: '下架文章', command: 'unpublish' }
}

// ==================== 响应式数据 ====================
let dataForm = reactive({
    page: 1,
    limit: 10,
    status: '',
    category_id: "",
    keyword: ""
}),
    categoriesRef = ref([]),
    tableDataRef = ref([]),
    totalRef = ref(0),
    selectedArticles = ref([]);

// ==================== 计算属性 ======================
// 分类数据（平铺 → 树形）
const categoryTree = computed(() => {
    const buildTree = (categories, parentId = null) => {
        return categories
            .filter(cat => cat.p_id === parentId)
            .map(cat => ({
                ...cat,
                children: buildTree(categories, cat.id)
            }))
    }
    return buildTree(categoriesRef.value)
})
// 状态下拉
const statusOptions = computed(() => {
    return Object.entries(STATUS_CONFIG).map(([value, config]) => ({
        value,
        label: config.text
    }))
})

// ==================== 权限系统 ======================
// 判断当前用户是否是文章作者
const isOwner = (article) => Number(userState.info?.id) === Number(article?.user_id);

const createPermissionChecker = (article) => {
    const status = article?.status
    const owner = isOwner(article)
    return {
        canEdit: hasPermission('content:update') && [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED].includes(status) && owner,
        canSubmit: (hasPermission('content:create') || hasPermission('content:update')) && [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED].includes(status) && owner,
        canWithdraw: hasPermission('content:update') && [ARTICLE_STATUS.PENDING, ARTICLE_STATUS.REVIEWING].includes(status) && owner,
        canStartReview: hasPermission('content:review') && status === ARTICLE_STATUS.PENDING,
        canApprove: hasPermission('content:review') && status === ARTICLE_STATUS.REVIEWING,
        canReject: hasPermission('content:review') && status === ARTICLE_STATUS.REVIEWING,
        canPublish: hasPermission('content:publish') && [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.PENDING].includes(status),
        canUnpublish: hasPermission('content:publish') && status === ARTICLE_STATUS.PUBLISHED,
        canDelete: hasPermission('content:delete') && [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED].includes(status)
    }
}
const canBatchSubmit = computed(() => selectedArticles.value.length > 0 && selectedArticles.value.every(article => createPermissionChecker(article).canSubmit))
const canBatchPublish = computed(() => selectedArticles.value.length > 0 && selectedArticles.value.every(article => createPermissionChecker(article).canPublish))
const canBatchDelete = computed(() => selectedArticles.value.length > 0 && selectedArticles.value.every(article => createPermissionChecker(article).canDelete))
const canEditArticle = (article) => createPermissionChecker(article).canEdit
const canDeleteArticle = (article) => createPermissionChecker(article).canDelete

// ==================== 操作方法 ======================
const getAvailableActions = (article) => {
    const checker = createPermissionChecker(article)
    const actions = []
    if (checker.canSubmit) actions.push(STATUS_ACTIONS.submit)
    if (checker.canWithdraw) actions.push(STATUS_ACTIONS.withdraw)
    if (checker.canStartReview) actions.push({ ...STATUS_ACTIONS.start_review, divided: actions.length > 0 })
    if (checker.canApprove) actions.push(STATUS_ACTIONS.approve)
    if (checker.canReject) actions.push(STATUS_ACTIONS.reject)
    if (checker.canPublish) actions.push({ ...STATUS_ACTIONS.publish, divided: actions.length > 0 })
    if (checker.canUnpublish) actions.push(STATUS_ACTIONS.unpublish)
    return actions
}

const showConfirmDialog = async (message, title, type = 'warning') => {
    try {
        await ElMessageBox.confirm(message, title, { confirmButtonText: '确定', cancelButtonText: '取消', type })
        return true
    } catch {
        return false
    }
}

const handleBatchOperation = async (operation, validate, successMessage) => {
    if (!validate) {
        ElMessage.warning('选中的文章不符合操作条件')
        return
    }
    const confirmed = await showConfirmDialog(`确定要${successMessage}选中的 ${selectedArticles.value.length} 篇文章吗？`, `批量${successMessage}`)
    if (!confirmed) return
    // 逐篇调用 update 状态
    try {
        await Promise.all(selectedArticles.value.map(a => articleSer._update({ id: a.id, status: operation })))
        ElMessage.success(`批量${successMessage}成功`)
        selectedArticles.value = []
        getData()
    } catch (e) {
        console.error(e)
        ElMessage.error(`批量${successMessage}失败`)
    }
}
const handleBatchDelete = async () => {
    if (!canBatchDelete.value) { ElMessage.warning('选中的文章不符合操作条件'); return }
    const confirmed = await showConfirmDialog(`确定要删除选中的 ${selectedArticles.value.length} 篇文章吗？`, '批量删除')
    if (!confirmed) return
    try {
        await Promise.all(selectedArticles.value.map(a => articleSer._del({ id: a.id })))
        ElMessage.success('批量删除成功')
        selectedArticles.value = []
        getData()
    } catch (e) {
        console.error(e)
        ElMessage.error('批量删除失败')
    }
}
const handleBatchSubmit = () => handleBatchOperation(ARTICLE_STATUS.PENDING, canBatchSubmit.value, '提交审核')
const handleBatchPublish = () => handleBatchOperation(ARTICLE_STATUS.PUBLISHED, canBatchPublish.value, '发布')

// 状态变更：approve/reject 走审核弹窗，其他直接 update
const handleStatusChange = async (article, command) => {
    if (command === 'approve') { showReviewDialog(article, 'approve'); return }
    if (command === 'reject') { showReviewDialog(article, 'reject'); return }
    const targetStatusMap = {
        submit: ARTICLE_STATUS.PENDING,
        withdraw: ARTICLE_STATUS.DRAFT,
        start_review: ARTICLE_STATUS.REVIEWING,
        publish: ARTICLE_STATUS.PUBLISHED,
        unpublish: ARTICLE_STATUS.DRAFT
    }
    const targetStatus = targetStatusMap[command]
    if (!targetStatus) return
    const confirmed = await showConfirmDialog(`确定要执行此操作吗？`, '提示')
    if (!confirmed) return
    try {
        await articleSer._update({ id: article.id, status: targetStatus })
        ElMessage.success('操作成功')
        getData()
    } catch (e) {
        console.error(e)
        ElMessage.error('操作失败')
    }
}

// ==================== 其他方法 ======================
const handleSelectionChange = (selection) => { selectedArticles.value = selection }
const getStatusConfig = (status) => STATUS_CONFIG[status] || { text: '未知', type: 'info' }
const viewDialogVisible = ref(false);
const viewArticle = reactive({});

const handleViewArticle = async (article) => {
    const res = await articleSer._detail({ id: article.id });
    Object.assign(viewArticle, res.data || {});
    viewDialogVisible.value = true;
};

// 打开审核弹窗：把 result 和 article（含 id、title）一起传
const showReviewDialog = (article, result) => {
    tableUtilRef.addOrUpdateHandle({ result }, article)
}

// ==================== 路由 ==========================
const addOrUpdateByRouter = (article) => {
    if (article) {
        if (!canEditArticle(article)) {
            ElMessage.warning('您没有编辑此文章的权限')
            return
        }
    } else {
        if (!hasPermission('content:create')) {
            ElMessage.warning('您没有创建文章的权限')
            return
        }
    }
    router.push({
        name: "blog-article-addOrEdit",
        params: {
            id: article ? String(article.id) : null,
        },
    });
};

// ==================== 初始化 ========================
const getData = () => {
    loading.value = true
    articleSer._getData(dataForm).then((res) => {
        tableDataRef.value = res.data?.list || []
        totalRef.value = res.data?.meta?.total || 0
        loading.value = false
    }).catch(() => {
        loading.value = false
    })
}

const getCategoryList = async () => {
    const res = await categorySer._getData()
    categoriesRef.value = res.data || []
}

const tableUtilRef = new TableUtilRef({
    fns: { getData },
    mixinViewModuleOptions: { deleteURL: "/article/del" }
}),
{ loading, headercellStyle, addOrUpdateRef, addOrUpdateVisible } = tableUtilRef;

onMounted(() => {
    getCategoryList()
    getData()
})
</script>

<style lang="scss" scoped>
.article-view {
    &__title {
        margin-bottom: 10px;
        font-size: 20px;
        font-weight: 600;
        color: #303133;
    }

    &__meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;
        font-size: 13px;
        color: #909399;
    }

    &__content {
        max-height: 60vh;
        overflow-y: auto;
        padding: 16px;
        border: 1px solid #ebeef5;
        border-radius: 4px;
    }
}

.title-content {
    .text {
        font-weight: 500;
        margin-bottom: 4px;
    }

    .desc {
        font-size: 12px;
        color: #909399;
        line-height: 1.4;
    }
}
</style>