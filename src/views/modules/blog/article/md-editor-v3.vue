<template>
    <hc-container v-loading="isLoadingRef">
        <el-form ref="formRef" :model="dataForm" :rules="rules" label-width="120px">
            <el-alert
              v-if="reviewComment"
              class="hc-mb"
              type="warning"
              show-icon
              :closable="false"
              title="审核意见"
              :description="reviewComment"
            />
            <el-form-item label="文章标题" prop="title">
                <el-input v-model="dataForm.title" placeholder="请输入文章标题" />
            </el-form-item>
            <el-form-item label="文章简介" prop="description">
                <el-input v-model="dataForm.description" type="textarea" :rows="3" placeholder="请输入文章简介" show-word-limit
                    maxlength="500" />
            </el-form-item>
            <el-form-item label="SEO 关键词" prop="seo_keyword">
                <el-input v-model="dataForm.seo_keyword" type="textarea" :rows="3" placeholder="请输入SEO关键词，多个关键词用逗号分隔"
                    show-word-limit maxlength="300" />
            </el-form-item>
            <el-form-item label="文章分类" prop="category_id">
                <el-tree-select v-model="dataForm.category_id" :data="categoryListRef" :props="treeSelectProps"
                    :render-after-expand="false" placeholder="请选择最底层分类" style="width: 100%" check-strictly />
            </el-form-item>
            <el-form-item label="封面图">
                <el-upload class="avatar-uploader" ref="uploadObj" accept=".jpg,.jpeg,.png" action="none" :limit="1"
                    :show-file-list="false" :auto-upload="false" :on-exceed="handleExceed"
                    :on-change="onChangeByPicture">
                    <img v-if="dataForm.img_url" :src="dataForm.img_url" />
                    <el-icon v-else size="28px" class="avatar-uploader-plus"><Plus /></el-icon>
                    <el-icon class="avatar-uploader-del" size="18px" v-if="dataForm.img_url" @click.stop="removeCoverImage"><Close /></el-icon>
                    <template #tip>
                        <div class="el-upload__tip">支持 jpg/png/jpeg 格式，文件大小不超过 500KB</div>
                    </template>
                </el-upload>
            </el-form-item>
            <el-form-item label="文章状态">
                <el-tag :type="getStatusTagType()" effect="light">{{ getStatusText() }}</el-tag>
                <span class="hc-ml-5 text-desc">({{ getStatusTips() }})</span>
            </el-form-item>
            <el-form-item label="排序编号" prop="sort_order">
                <el-input-number v-model.number="dataForm.sort_order" :min="1" :max="999" controls-position="right" />
            </el-form-item>
            <el-form-item label="评论开关" prop="comment_switch">
                <el-switch v-model="dataForm.comment_switch" :active-value="1" :inactive-value="0" active-text="开启"
                    inactive-text="关闭" />
            </el-form-item>
            <el-form-item label="内容" prop="content">
                <MdEditor
                    v-model="dataForm.content"
                    :toolbars="toolbars"
                    :on-upload-img="onUploadImg"
                    language="zh-CN"
                    preview-theme="github"
                    placeholder="请输入文章内容..."
                    style="height: 800px;"
                />
            </el-form-item>
        </el-form>
        <template #footer>
            <el-row justify="end">
                <!-- 保存草稿按钮 -->
                <el-button type="primary" @click="handleSaveDraft" v-if="canSaveDraft">{{ saveDraftText }}</el-button>
                <!-- 提交审核按钮 -->
                <el-button type="primary" @click="submitForm('pending')" v-if="showSubmitButton">{{ submitButtonText }}</el-button>
                <!-- 发布按钮 -->
                <el-button type="primary" plain @click="submitForm('published')" v-if="showPublishButton">{{ publishButtonText }}</el-button>
                <el-button v-if="!props.id" @click="resetForm('dataForm')">重置</el-button>
            </el-row>
        </template>
    </hc-container>
</template>

<script setup>
import { reactive, ref, computed, defineAsyncComponent } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Close, Plus } from '@element-plus/icons-vue';
import { articleSer, categorySer, uploadSer } from "@/API/blog/index.js";
import { hasPermission } from "@/store/modules/permission.js";

// 编辑器体积较大，异步加载，先渲染页面框架/表单，再加载编辑器
const MdEditor = defineAsyncComponent(async () => {
    await import('md-editor-v3/lib/style.css');
    const mod = await import('md-editor-v3');
    return mod.MdEditor;
});

const props = defineProps({ id: String })

// 分类选择器配置：禁用非叶子节点
const treeSelectProps = {
    value: 'id',
    label: 'name',
    children: 'children',
    disabled: (data) => data.children && data.children.length > 0
}

// md-editor-v3 工具栏
const toolbars = [
    'bold', 'underline', 'italic', 'strikeThrough', '-',
    'title', 'sub', 'sup', 'quote', 'unorderedList', 'orderedList', 'task', '-',
    'codeRow', 'code', 'link', 'image', 'table', '-',
    'revoke', 'next', '-',
    'prettier', 'pageFullscreen', 'fullscreen', 'preview', 'catalog'
]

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
    [ARTICLE_STATUS.DRAFT]: { text: '草稿', type: 'info', tip: '文章尚未完成，仅自己可见' },
    [ARTICLE_STATUS.PENDING]: { text: '待审核', type: 'warning', tip: '已提交审核，等待审核人员处理' },
    [ARTICLE_STATUS.REVIEWING]: { text: '审核中', type: 'primary', tip: '文章正在审核中' },
    [ARTICLE_STATUS.PUBLISHED]: { text: '已发布', type: 'success', tip: '文章已发布，用户可见' },
    [ARTICLE_STATUS.REJECTED]: { text: '已驳回', type: 'danger', tip: '文章审核被驳回，请修改后重新提交' }
}

// 审核意见
const reviewComment = ref('');

// 表单数据
let dataForm = reactive({
    id: null,
    title: '',
    description: '',
    content: '',
    seo_keyword: '',
    img_url: '',
    category_id: null,
    status: ARTICLE_STATUS.DRAFT,
    sort_order: 1,
    comment_switch: 1
}),
    isLoadingRef = ref(false),
    categoryListRef = ref([]),
    fileObj = null;

// 表单引用
const formRef = ref(null),
    uploadObj = ref(null),
    // 修复 2：rules 不能是空对象，否则前端永远不拦截，全部交给后端返回 400
    rules = reactive({
        title: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
        description: [{ required: true, message: '请输入文章简介', trigger: 'blur' }],
        seo_keyword: [{ required: true, message: '请输入 SEO 关键词', trigger: 'blur' }],
        category_id: [{ required: true, message: '请选择分类', trigger: 'change' }],
        content: [{ required: true, message: '请输入文章内容', trigger: 'blur' }],
    });

// 允许上传的文件后缀
const fileType = ["png", "gif", "jpg", "jpeg"];

// 获取分类列表
const getCategoryList = async () => {
    const res = await categorySer._getData();
    const flat = res.data || [];
    const buildTree = (categories, parentId = null) => {
        return categories
            .filter(cat => cat.p_id === parentId)
            .map(cat => {
                const children = buildTree(categories, cat.id)
                return {
                    ...cat,
                    children: children.length > 0 ? children : undefined
                }
            })
            .sort((a, b) => a.sort_order - b.sort_order)
    }
    categoryListRef.value = buildTree(flat);
}
// 编辑时根据 id 查详情回填
const getArticleDetailById = async (id) => {
    const res = await articleSer._detail({ id });
    if (!res || !res.data) return;
    for (var key of Object.keys(res.data)) {
        if (dataForm.hasOwnProperty(key)) dataForm[key] = res.data[key];
    }
    // 审核意见单独回填到 reviewComment，用于页面顶部显示
    reviewComment.value = res.data.review_comment || '';
}

// 初始化：详情 + 分类并行请求，try/finally 保证 isLoadingRef 一定被重置
const init = async () => {
    isLoadingRef.value = true;
    try {
        await Promise.all([getCategoryList(), props.id ? getArticleDetailById(props.id) : Promise.resolve()]);
    } catch (e) {
        console.error('初始化失败:', e);
    } finally {
        isLoadingRef.value = false;
    }
};

init();

// ===== 编辑器内图片上传（走七牛）=====
const onUploadImg = async (files, callback) => {
    try {
        const urls = await Promise.all(
            files.map(async (file) => {
                const fd = new FormData()
                fd.append('file', file)
                const res = await uploadSer._uploadImg(fd, 'local')
                return res.data?.url || ''
            })
        )
        callback(urls.filter(Boolean))
    } catch (e) {
        ElMessage.error('图片上传失败：' + (e.message || e))
        callback([])
    }
}

// ===== 封面图上传（走七牛）=====
const uploadImage = async () => {
    if (!fileObj) return null
    try {
        const fd = new FormData()
        fd.append('file', fileObj.raw)
        const res = await uploadSer._uploadImg(fd, 'local')
        return res.data?.url || null
    } catch (error) {
        ElMessage.error('封面图上传失败')
        throw error
    }
}

// 超出上传数量时替换
const handleExceed = (files) => {
    uploadObj.value.clearFiles()
    uploadObj.value.handleStart(files[0])
}

// 选择封面图时的本地校验
const onChangeByPicture = (file) => {
    const fileExt = file.name.replace(/.+\./, "").toLowerCase();
    const isLt5M = file.size / 1024 / 1024 < 0.5;
    if (!isLt5M) {
        ElMessage({ type: 'warning', message: '上传文件大小不能超过 500kb!' });
        return false;
    }
    const isFileExt = fileType.includes(fileExt);
    if (!isFileExt) {
        ElMessage({ message: `不能上传${fileExt}类型的文件`, type: 'warning' });
        return false;
    }
    dataForm.img_url = URL.createObjectURL(file.raw);
    fileObj = file;
    return isFileExt;
}

// 移除封面
const removeCoverImage = () => {
    dataForm.img_url = ''
    fileObj = null
    if (uploadObj.value) uploadObj.value.clearFiles()
}


// 执行提交
const performSubmit = async (targetStatus) => {
    const originalStatus = dataForm.status;
    try {
        // 1. 上传封面（若有新图）
        let imageUrl = dataForm.img_url;
        if (fileObj && fileObj.raw) {
            imageUrl = await uploadImage();
            if (imageUrl) dataForm.img_url = imageUrl;
        }
        // 2. 二次确认
        const { confirmMessage, operationName } = getConfirmMessage(targetStatus);
        await ElMessageBox.confirm(confirmMessage, `${operationName}文章`, { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
        // 3. 提交
        dataForm.status = targetStatus;
        const { id } = props;
        await (id ? articleSer._update(dataForm) : articleSer._create(dataForm));
        ElMessage.success(`${id ? '更新' : '创建'}成功`);
    } catch (error) {
        // 提交失败回滚 status，避免页面显示"已发布"但实际还是草稿
        dataForm.status = originalStatus;
        if (error !== 'cancel') console.log('提交失败:', error);
    }
}

// 表单提交总入口
const submitForm = async (targetStatus = null) => {
    if (!formRef.value) return;
    try {
        await formRef.value.validate();
        if (props.id) {
            if (![ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED].includes(dataForm.status)) {
                ElMessage.warning('当前文章状态不允许编辑');
                return;
            }
        }
        if (targetStatus === ARTICLE_STATUS.PUBLISHED && !hasPermission('content:publish')) {
            ElMessage.warning('您没有发布文章的权限');
            return;
        }
        if ((targetStatus === ARTICLE_STATUS.PENDING || targetStatus === ARTICLE_STATUS.DRAFT) && !hasPermission('content:create') && !hasPermission('content:update')) {
            ElMessage.warning('您没有提交或保存文章的权限');
            return;
        }
        await performSubmit(targetStatus);
    } catch (error) {
        console.log('表单验证失败:', error);
    }
}

// 保存草稿
const handleSaveDraft = async () => { await submitForm(ARTICLE_STATUS.DRAFT) }

// 按钮文本
const saveDraftText = computed(() => !props.id ? '保存草稿' : '更新草稿')
const submitButtonText = computed(() => {
    if (!props.id) return '创建并提交审核'
    return dataForm.status === ARTICLE_STATUS.REJECTED ? '重新提交审核' : '提交审核'
})
const publishButtonText = computed(() => !props.id ? '创建并发布' : '立即发布')

// 按钮显示控制
const canSaveDraft = computed(() => {
    if (!props.id) return hasPermission('content:create')
    // 保存草稿：只对草稿状态显示
    return hasPermission('content:update') && dataForm.status === ARTICLE_STATUS.DRAFT
})
const showSubmitButton = computed(() => {
    const has = hasPermission('content:create') || hasPermission('content:update')
    if (!has) return false
    if (!props.id) return true
    // 提交审核：草稿和已驳回都显示
    return [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED].includes(dataForm.status)
})
const showPublishButton = computed(() => {
    if (!hasPermission('content:publish')) return false
    if (!props.id) return true
    // 立即发布：只对草稿状态显示
    return dataForm.status === ARTICLE_STATUS.DRAFT
})

// 获取二次确认文案
const getConfirmMessage = (targetStatus) => {
    let confirmMessage = '', operationName = ''
    if (!props.id) {
        operationName = '创建'
        switch (targetStatus) {
            case ARTICLE_STATUS.PUBLISHED: confirmMessage = '确定要创建并发布这篇文章吗？'; break
            case ARTICLE_STATUS.PENDING: confirmMessage = '确定要创建并提交审核这篇文章吗？'; break
            default: confirmMessage = '确定要保存为草稿吗？'
        }
    } else {
        operationName = '更新'
        switch (targetStatus) {
            case ARTICLE_STATUS.PUBLISHED: confirmMessage = '确定要发布这篇文章吗？'; break
            case ARTICLE_STATUS.PENDING: confirmMessage = dataForm.status === ARTICLE_STATUS.REJECTED ? '确定要重新提交审核这篇文章吗？' : '确定要提交审核这篇文章吗？'; break
            default: confirmMessage = '确定要保存更改吗？'
        }
    }
    return { confirmMessage, operationName }
}

// 状态显示辅助
const getStatusTagType = () => STATUS_CONFIG[dataForm.status]?.type || 'info'
const getStatusText = () => STATUS_CONFIG[dataForm.status]?.text || '未知'
const getStatusTips = () => STATUS_CONFIG[dataForm.status]?.tip || ''

// 重置表单
const resetForm = () => {
    Object.assign(dataForm, {
        id: null, title: '', description: '', content: '', seo_keyword: '', img_url: '',
        category_id: null, status: ARTICLE_STATUS.DRAFT, sort_order: 1, comment_switch: 1
    });
    reviewComment.value = '';
    fileObj = null;
    formRef.value?.resetFields();
}
</script>

<!-- # 安装
yarn add md-editor-v3@^7.1.0

# 移除 wangeditor（如果不再用）
yarn remove @wangeditor/editor @wangeditor/editor-for-vue -->