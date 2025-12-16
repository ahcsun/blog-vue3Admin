<template>
    <hc-container v-loading="loading">
        <!-- 表单查询 筛选 -->
        <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
            <div>
                <label>分类</label>
                <el-tree-select class="hc-mr-15" v-model="dataForm.category_id" :data="categoryTree" :props="{ value: 'id', label: 'name' }" placeholder="请选择分类" clearable />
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
            <el-table-column label="作者" min-width="100" align="center" prop="author.name" />
            <el-table-column label="浏览" min-width="80" align="center" prop="browse_num" />
            <el-table-column label="点赞" min-width="80" align="center" prop="favorite_num" />
            <el-table-column label="发布时间" min-width="150" align="center" prop="published_at" />
            <el-table-column label="封面图" width="200" align="center">
                <template #default="{ row }">
                    <img v-if="row.img_url" :src="row.img_url" width="50" height="50" :alt="row.title" />
                    <img v-else src="../../image/darkblue@2x.png" width="50" height="50"/>
                </template>
            </el-table-column>
            <el-table-column fixed="right" width="292" label="操作">
                <template #default="{ row }">
                    <el-button size="small" @click="handleViewArticle(row)" type="primary" plain>查看</el-button>
                    <el-button size="small" v-if="canEditArticle(row)" type="primary" @click="addOrUpdateByRouter(row)">编辑</el-button>
                    <icon-button size="small"  v-if="canDeleteArticle(row)" @confirm="tableUtilRef.deleteHandle(row.id)" />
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
        <!-- 审核弹窗-->
        <ReviewDialog  v-if="addOrUpdateVisible" ref="addOrUpdateRef" @closeDrawer="getData" />
    </hc-container>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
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
// router
const router = useRouter();

// ==================== 配置定义 ====================
const currentUserRoleId = ref(4);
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

// 角色权限映射
const ROLE_PERMISSIONS = {
    4: ['content:read', 'content:create', 'content:update', 'content:publish', 'content:delete', 'content:review'],
    5: [],
    7: [],
    8: [],
    9: [],
    10: ['content:read', 'content:create', 'content:update', 'content:publish', 'content:delete', 'content:review'],
    11: ['content:read', 'content:create', 'content:update'],
    12: ['content:read', 'content:publish', 'content:review'],
    13: [],
    14: [],
    15: ['content:read'],
    16: ['content:read']
}

// ==================== 响应式数据 ====================
let dataForm = reactive({
    page: 1,
    limit: 10,
    status: '',
    category_id:"",
    keyword: ""
}),
    categoriesRef = ref([]),
    tableDataRef = ref([]),
    totalRef = ref(0),
    selectedArticles = ref([]);

// ==================== 计算属性 ======================
// 分类数据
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
// 状态数据
const statusOptions = computed(() => {
    return Object.entries(STATUS_CONFIG).map(([value, config]) => ({
        value,
        label: config.text
    }))
})
// 当前用户权限
const currentUserPermissions = computed(() => {
    return ROLE_PERMISSIONS[currentUserRoleId.value] || []
})

// ==================== 权限系统 ======================
// 统一的权限检查函数
const hasPermission = (permission) => {
    return currentUserPermissions.value.includes(permission)
}
// 权限检查器工厂函数 - 统一管理权限验证逻辑
const createPermissionChecker = (article) => {
    const status = article?.status

    return {
        // 编辑权限：草稿和驳回状态可编辑
        canEdit: hasPermission('content:update') && [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED].includes(status),

        // 提交权限：草稿和驳回状态可提交
        canSubmit: (hasPermission('content:create') || hasPermission('content:update')) && [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED].includes(status),

        // 撤回权限：待审核和审核中状态可撤回
        canWithdraw: hasPermission('content:update') && [ARTICLE_STATUS.PENDING, ARTICLE_STATUS.REVIEWING].includes(status),

        // 开始审核权限：待审核状态可开始审核
        canStartReview: hasPermission('content:review') && status === ARTICLE_STATUS.PENDING,

        // 审核通过权限：审核中状态可通过
        canApprove: hasPermission('content:review') && status === ARTICLE_STATUS.REVIEWING,

        // 审核驳回权限：审核中状态可驳回
        canReject: hasPermission('content:review') && status === ARTICLE_STATUS.REVIEWING,

        // 发布权限：草稿、待审核、审核中状态可发布
        canPublish: hasPermission('content:publish') && [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.PENDING, ARTICLE_STATUS.REVIEWING].includes(status),

        // 下架权限：已发布状态可下架
        canUnpublish: hasPermission('content:publish') && status === ARTICLE_STATUS.PUBLISHED,

        // 删除权限：草稿和驳回状态可删除
        canDelete: hasPermission('content:delete') && [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED].includes(status)
    }
}
// 批量操作权限检查 every严格检查，some宽松检查
const canBatchSubmit = computed(() => {
    return selectedArticles.value.length > 0 && selectedArticles.value.every(article => {
            const checker = createPermissionChecker(article)
            return checker.canSubmit
        })
})
const canBatchPublish = computed(() => {
    return selectedArticles.value.length > 0 && selectedArticles.value.every(article => {
            const checker = createPermissionChecker(article)
            return checker.canPublish
        })
})
const canBatchDelete = computed(() => {
    return selectedArticles.value.length > 0 && selectedArticles.value.every(article => {
            const checker = createPermissionChecker(article)
            return checker.canDelete
        })
})
// 单个文章权限检查（保持原有接口）
const canEditArticle = (article) => {
    return createPermissionChecker(article).canEdit
}
const canDeleteArticle = (article) => {
    return createPermissionChecker(article).canDelete
}

// ==================== 操作方法 ======================
// 获取可用的操作列表
const getAvailableActions = (article) => {
    const checker = createPermissionChecker(article)
    const actions = []

    if (checker.canSubmit) {
        actions.push(STATUS_ACTIONS.submit)
    }

    if (checker.canWithdraw) {
        actions.push(STATUS_ACTIONS.withdraw)
    }

    if (checker.canStartReview) {
        actions.push({ ...STATUS_ACTIONS.start_review, divided: actions.length > 0 })
    }

    if (checker.canApprove) {
        actions.push(STATUS_ACTIONS.approve)
    }

    if (checker.canReject) {
        actions.push(STATUS_ACTIONS.reject)
    }

    if (checker.canPublish) {
        actions.push({ ...STATUS_ACTIONS.publish, divided: actions.length > 0 })
    }

    if (checker.canUnpublish) {
        actions.push(STATUS_ACTIONS.unpublish)
    }

    return actions
}
// 统一的确认对话框
const showConfirmDialog = async (message, title, type = 'warning') => {
    try {
        await ElMessageBox.confirm(message, title, {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type,
        })
        return true
    } catch (error) {
        return false
    }
}
// 批量操作处理
const handleBatchOperation = async (operation, validate, successMessage) => {
    if (!validate) {
        ElMessage.warning('选中的文章不符合操作条件')
        return
    }

    const confirmed = await showConfirmDialog(
        `确定要${successMessage}选中的 ${selectedArticles.value.length} 篇文章吗？`,
        `批量${successMessage}`,
        'warning'
    )

    if (confirmed) {
        try {
            // 实际项目中调用API
            ElMessage.success(`批量${successMessage}成功`)
            selectedArticles.value = []
            getData()
        } catch (error) {
            console.error(`${successMessage}失败:`, error)
            ElMessage.error(`${successMessage}失败`)
        }
    }
}
// 批量操作处理函数
const handleBatchDelete = () => {
    handleBatchOperation('delete', canBatchDelete, '删除')
}
const handleBatchSubmit = () => {
    handleBatchOperation('submit', canBatchSubmit, '提交审核')
}
const handleBatchPublish = () => {
    handleBatchOperation('publish', canBatchPublish, '发布')
}
// 单个文章操作
const handleStatusChange = async (article, command) => {
    const actionHandlers = {
        submit: () => handleSubmitReview(article),
        withdraw: () => handleWithdrawReview(article),
        start_review: () => handleStartReview(article),
        approve: () => showReviewDialog(article, 'approve'),
        reject: () => showReviewDialog(article, 'reject'),
        publish: () => handlePublishArticle(article),
        unpublish: () => handleUnpublishArticle(article)
    }

    const handler = actionHandlers[command]
    if (handler) {
        await handler()
    }
}
// 统一的文章状态操作
const handleArticleStatusOperation = async (article, operation, message, type = 'info') => {
    const confirmed = await showConfirmDialog(message, operation, type)
    if (confirmed) {
        try {
            // 实际项目中调用API
            ElMessage.success(`${operation}成功`)
            getData()
        } catch (error) {
            console.error(`${operation}失败:`, error)
            ElMessage.error(`${operation}失败`)
        }
    }
}
const handleSubmitReview = (article) => {
    handleArticleStatusOperation(article, '提交审核', '确定要提交文章审核吗？', 'warning')
}
const handleWithdrawReview = (article) => {
    handleArticleStatusOperation(article, '撤回审核', '确定要撤回审核吗？文章将退回草稿状态。', 'warning')
}
const handleStartReview = (article) => {
    handleArticleStatusOperation(article, '开始审核', '确定要开始审核这篇文章吗？', 'warning')
}
const handlePublishArticle = (article) => {
    handleArticleStatusOperation(article, '发布', '确定要直接发布这篇文章吗？', 'warning')
}
const handleUnpublishArticle = (article) => {
    handleArticleStatusOperation(article, '下架', '确定要下架这篇文章吗？', 'warning')
}

// ==================== 其他方法 ======================
const handleSelectionChange = (selection) => {
    selectedArticles.value = selection
}
const getStatusConfig = (status) => {
    return STATUS_CONFIG[status] || { text: '未知', type: 'info' }
}
const handleViewArticle = (article) => {
    window.open(`/blog/article/${article.id}`, '_blank')
}
const showReviewDialog = (article, result) => {
    tableUtilRef.addOrUpdateHandle({ result }, article);
}

// ==================== 路由 ==========================
const addOrUpdateByRouter = (article) => {
    if (article) {
     if (!canEditArticle(article)) {
        ElMessage.warning('您没有编辑此文章的权限')
        return;
      }
    } else {
        if (!hasPermission('content:create')) {
           ElMessage.warning('您没有创建文章的权限')
           return;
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
    loading.value = true;
    // 如果没有查看权限，返回空数据
    if (!hasPermission('content:read')) {
        tableDataRef.value = [];
        totalRef.value = 0;
        return
    }
    articleSer._getData(dataForm).then(({ data }) => {
        tableDataRef.value = getMockArticles();
        loading.value = false;
    }).catch(err => {
        console.error(err);
        loading.value = false;
    });

},
getCategoryList = async () => {
    const res = await categorySer._getData();
    categoriesRef.value = [
        { id: 1, name: '技术文章', p_id: null },
        { id: 2, name: '生活随笔', p_id: null },
        { id: 3, name: '前端开发', p_id: 1 },
        { id: 4, name: '后端开发', p_id: 1 },
        { id: 5, name: '移动开发', p_id: 1 },
        { id: 6, name: '旅行游记', p_id: 2 },
        { id: 7, name: '读书笔记', p_id: 2 }
    ];
}
const tableUtilRef = new TableUtilRef({
    fns: {
        getData,
    },
    mixinViewModuleOptions: {
        deleteURL: "/article/del",
    }
}),
{ loading, headercellStyle, addOrUpdateRef, addOrUpdateVisible } = tableUtilRef;

// 完整的模拟数据 - 保留所有测试用例
const getMockArticles = () => {
    return [
        {
            id: 1,
            title: 'Vue 3 组合式 API 详解',
            description: '深入理解 Vue 3 组合式 API 的使用方法和最佳实践',
            img_url: 'http://localhost:8080/image/theme/d2/logo/all.png',
            category: { id: 3, name: '前端开发' },
            author: { id: 1, name: '张三' },
            status: ARTICLE_STATUS.DRAFT,
            browse_num: 0,
            favorite_num: 0,
            published_at: null
        },
        {
            id: 2,
            title: 'Node.js 性能优化指南',
            description: '提升 Node.js 应用性能的实用技巧和工具',
            img_url: null,
            category: { id: 4, name: '后端开发' },
            author: { id: 1, name: '张三' },
            status: ARTICLE_STATUS.PENDING,
            browse_num: 0,
            favorite_num: 0,
            published_at: null
        },
        {
            id: 3,
            title: 'CSS Grid 布局完全指南',
            description: '全面掌握 CSS Grid 布局的各种用法和技巧',
            img_url: '',
            category: { id: 3, name: '前端开发' },
            author: { id: 2, name: '李四' },
            status: ARTICLE_STATUS.REVIEWING,
            browse_num: 0,
            favorite_num: 0,
            published_at: null
        },
        {
            id: 4,
            title: '如何设计一个优雅的 RESTful API',
            description: 'RESTful API 设计的最佳实践和常见误区',
            img_url: null,
            category: { id: 4, name: '后端开发' },
            author: { id: 2, name: '李四' },
            status: ARTICLE_STATUS.PUBLISHED,
            browse_num: 89,
            favorite_num: 12,
            published_at: '2024-01-10T14:20:00Z'
        },
        {
            id: 5,
            title: '微服务架构设计模式',
            description: '微服务架构的常见设计模式和实现方案',
            img_url: null,
            category: { id: 4, name: '后端开发' },
            author: { id: 1, name: '张三' },
            status: ARTICLE_STATUS.REJECTED,
            browse_num: 0,
            favorite_num: 0,
            published_at: null
        },
        {
            id: 6,
            title: 'React Hooks 深入解析',
            description: '深入理解 React Hooks 的工作原理和使用技巧',
            img_url: '',
            category: { id: 3, name: '前端开发' },
            author: { id: 3, name: '王五' },
            status: ARTICLE_STATUS.DRAFT,
            browse_num: 0,
            favorite_num: 0,
            published_at: null
        },
        {
            id: 7,
            title: 'Docker 容器化部署实战',
            description: '使用 Docker 进行应用容器化部署的完整流程',
            img_url: null,
            category: { id: 4, name: '后端开发' },
            author: { id: 3, name: '王五' },
            status: ARTICLE_STATUS.PUBLISHED,
            browse_num: 156,
            favorite_num: 23,
            published_at: '2024-01-08T09:30:00Z'
        },
        {
            id: 8,
            title: 'TypeScript 类型编程进阶',
            description: '掌握 TypeScript 高级类型编程技巧',
            img_url: '',
            category: { id: 3, name: '前端开发' },
            author: { id: 2, name: '李四' },
            status: ARTICLE_STATUS.REVIEWING,
            browse_num: 0,
            favorite_num: 0,
            published_at: null
        },
        {
            id: 9,
            title: 'MySQL 索引优化原理',
            description: '深入理解 MySQL 索引工作原理和优化策略',
            img_url: null,
            category: { id: 4, name: '后端开发' },
            author: { id: 1, name: '张三' },
            status: ARTICLE_STATUS.PENDING,
            browse_num: 0,
            favorite_num: 0,
            published_at: null
        },
        {
            id: 10,
            title: '前端工程化实践指南',
            description: '现代前端工程化的完整解决方案',
            img_url: '',
            category: { id: 3, name: '前端开发' },
            author: { id: 3, name: '王五' },
            status: ARTICLE_STATUS.PUBLISHED,
            browse_num: 234,
            favorite_num: 45,
            published_at: '2024-01-05T16:45:00Z'
        },
        {
            id: 11,
            title: 'Spring Boot 微服务实战',
            description: '使用 Spring Boot 构建微服务架构的完整指南',
            img_url: null,
            category: { id: 4, name: '后端开发' },
            author: { id: 2, name: '李四' },
            status: ARTICLE_STATUS.REJECTED,
            browse_num: 0,
            favorite_num: 0,
            published_at: null
        },
        {
            id: 12,
            title: 'Webpack 5 配置详解',
            description: '全面掌握 Webpack 5 的配置和使用技巧',
            img_url: '',
            category: { id: 3, name: '前端开发' },
            author: { id: 1, name: '张三' },
            status: ARTICLE_STATUS.DRAFT,
            browse_num: 0,
            favorite_num: 0,
            published_at: null
        }
    ]
}

getCategoryList();
getData();

</script>


<style lang="scss" scoped>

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