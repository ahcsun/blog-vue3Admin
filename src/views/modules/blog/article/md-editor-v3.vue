<template>
    <hc-container v-loading="isLoadingRef">
        <el-form ref="formRef" :model="dataForm" :rules="rules" label-width="120px">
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
                    placeholder="请选择最底层分类" style="width: 100%" check-strictly />
            </el-form-item>
            <el-form-item label="封面图">
                <el-upload class="avatar-uploader" ref="uploadObj" accept=".jpg,.jpeg,.png" action="none" :limit="1"
                    list-type="picture" :show-file-list="false" :auto-upload="false" :on-exceed="handleExceed"
                    :on-change="onChangeByPicture">
                    <img v-if="dataForm.img_url" :src="dataForm.img_url" width="80" height="80" class="avatar" />
                    <i v-else class="el-icon-plus avatar-uploader-icon" />
                    <el-button v-if="dataForm.img_url" type="danger" size="small"
                        @click.stop="removeCoverImage">移除</el-button>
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
                <MdEditor v-model="dataForm.content" :toolbars="toolbars" :on-upload-img="onUploadImg" language="zh-CN"
                    preview-theme="github" placeholder="请输入文章内容..." style="height: 800px;" />
            </el-form-item>
        </el-form>
        <template #footer>
            <el-row justify="end">
                <!-- 保存草稿按钮 -->
                <el-button type="primary" @click="handleSaveDraft" v-if="canSaveDraft">{{ saveDraftText }}</el-button>
                <!-- 提交审核按钮 -->
                <el-button type="primary" @click="submitForm('pending')" v-if="showSubmitButton">{{ submitButtonText
                    }}</el-button>
                <!-- 发布按钮 -->
                <el-button type="primary" plain @click="submitForm('published')" v-if="showPublishButton">{{
                    publishButtonText
                    }}</el-button>
                <el-button @click="resetForm('dataForm')">重置</el-button>
            </el-row>
        </template>
    </hc-container>
</template>

<script setup>
import { reactive, ref, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
// Markdown 编辑器
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
// service
import { articleSer, categorySer, uploadSer } from "@/API/blog/index.js";

const props = defineProps({
    id: String,
})

// ==================== 分类选择 ====================
// 分类选择配置 - 禁用非叶子节点
const treeSelectProps = {
    value: 'id',
    label: 'name',
    children: 'children',
    disabled: (data) => {
        // 如果有子节点，就禁用该节点（只能选择叶子节点）
        return data.children && data.children.length > 0
    }
}

// ==================== 编辑器工具栏配置 ====================
const toolbars = [
    'bold', 'underline', 'italic', 'strikeThrough', '-',
    'title', 'sub', 'sup', 'quote', 'unorderedList', 'orderedList', 'task', '-',
    'codeRow', 'code', 'link', 'image', 'table', '-',
    'revoke', 'next', '-',
    'prettier', 'pageFullscreen', 'fullscreen', 'preview', 'catalog'
]

// ==================== 权限系统集成 ====================
// 模拟当前用户角色（实际应从登录信息中获取）
const currentUserRoleId = ref(4) // 默认内容编辑角色

// 角色权限映射
const rolePermissions = {
    // 系统管理角色权限
    4: ['content:read', 'content:create', 'content:update', 'content:publish', 'content:delete', 'content:review'], // 超级管理员
    5: [], // 安全管理员（无内容权限）

    // 运维管理角色权限
    7: [], // 运维管理员（无内容权限）
    8: [], // 数据库管理员（无内容权限）
    9: [], // 系统监控员（无内容权限）

    // 内容管理角色权限
    10: ['content:read', 'content:create', 'content:update', 'content:publish', 'content:delete', 'content:review'], // 内容主管
    11: ['content:read', 'content:create', 'content:update'], // 内容编辑
    12: ['content:read', 'content:publish', 'content:review'], // 内容审核

    // 用户管理角色权限
    13: [], // 用户管理员（无内容权限）
    14: [], // 用户审核员（无内容权限）
    15: ['content:read'], // VIP用户
    16: ['content:read']  // 普通用户
}

// 文章状态定义
const ARTICLE_STATUS = {
    DRAFT: 'draft',
    PENDING: 'pending',
    REVIEWING: 'reviewing',
    PUBLISHED: 'published',
    REJECTED: 'rejected'
}

const STATUS_CONFIG = {
    [ARTICLE_STATUS.DRAFT]: { text: '草稿', type: 'info', tip: '文章尚未完成，仅自己可见' },
    [ARTICLE_STATUS.PENDING]: { text: '待审核', type: 'warning', tip: '已提交审核，等待审核人员处理' },
    [ARTICLE_STATUS.REVIEWING]: { text: '审核中', type: 'primary', tip: '文章正在审核中' },
    [ARTICLE_STATUS.PUBLISHED]: { text: '已发布', type: 'success', tip: '文章已发布，用户可见' },
    [ARTICLE_STATUS.REJECTED]: { text: '已驳回', type: 'danger', tip: '文章审核被驳回，请修改后重新提交' }
}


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


const validateContent = (rule, value, callback) => {
    if (!dataForm.content || dataForm.content.trim() === '') {
        callback(new Error('文章内容不能为空'))
    } else {
        callback()
    }
};

const formRef = ref(null),
    uploadObj = ref(null),
    rules = reactive({
        // title: [{ required: true, message: "请输入文章标题", trigger: "blur" }],
        // description: [{ required: true, message: "请输入文章描述", trigger: "blur" }],
        // seo_keyword: [{ required: true, message: "请输入 SEO 关键字", trigger: "blur" }],
        // status: [{ required: true, message: "请输入展示状态", trigger: "blur" }],
        // sort_order: [{ required: true, message: "请输入文章排序", trigger: "blur" },{ type: 'number', message: '必须是正整数', min: 1 },],
        // category_id: [{ required: true, message: "请选择分类", trigger: "change" }],
        // content: [{ required: true, message: "请输入文章内容", trigger: "blur" } ,{validator: validateContent, trigger: "change"}],
    });

const fileType = ["png", "gif", "jpg", "jpeg"];

const getCategoryList = async () => {
    //获取分类列表
    isLoadingRef.value = true;
    categoryListRef.value = (await categorySer._getData()).data;
    isLoadingRef.value = false;
},
    submitForm = async (targetStatus = null) => {
        if (!formRef.value) return;
        try {
            // 1. 表单验证
            await formRef.value.validate();

            // 2. 编辑模式状态检查
            if (props.id) {
                if (![ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED].includes(dataForm.status)) {
                    ElMessage.warning('当前文章状态不允许编辑')
                    return;
                }
            }

            // 3. 权限检查（使用目标状态进行判断）
            if (targetStatus === ARTICLE_STATUS.PUBLISHED && !hasPermission('content:publish')) {
                ElMessage.warning('您没有发布文章的权限');
                return;
            }

            if ((targetStatus === ARTICLE_STATUS.PENDING || targetStatus === ARTICLE_STATUS.DRAFT) && !hasPermission('content:create') && !hasPermission('content:update')) {
                ElMessage.warning('您没有提交或保存文章的权限');
                return;
            }

            // 4. 执行提交，传递目标状态
            await performSubmit(targetStatus);
        } catch (error) {
            console.log('表单验证失败:', error);
        }
    };

//编辑文章的时候根据文章id查询文章详情
const getArticleDetailById = (id) => {
    isLoadingRef.value = true;
    articleSer._detail({ id }).then((res) => {
        if (!res || !res.data) return;
        for (var key of Object.keys(res.data)) {
            if (dataForm.hasOwnProperty(key)) {
                dataForm[key] = res.data[key];
            }
        }
        isLoadingRef.value = false;
    });
};

if (props.id) {
    getArticleDetailById(props.id);
} else {
    dataForm.id = null;
}

getCategoryList();

// ==================== 操作方法优化 ====================
const handleSaveDraft = async () => {
    // 调用提交方法
    await submitForm(ARTICLE_STATUS.DRAFT);
}

// ==================== 按钮文本计算 ====================
const saveDraftText = computed(() => {
    return !props.id ? '保存草稿' : '更新草稿'
})

const submitButtonText = computed(() => {
    if (!props.id) return '创建并提交审核'

    // 使用原始状态判断是否为驳回状态
    return dataForm.status === ARTICLE_STATUS.REJECTED ? '重新提交审核' : '提交审核';
})

const publishButtonText = computed(() => {
    return !props.id ? '创建并发布' : '立即发布'
})

// ==================== 按钮显示控制 ====================
// 保存草稿权限：新增时需要有创建权限，编辑时需要有更新权限
const canSaveDraft = computed(() => {
    if (!props.id) {
        // 新增模式：显示保存草稿
        return hasPermission('content:create');
    } else {
        // 编辑模式：只有草稿和驳回状态显示更新草稿
        return hasPermission('content:update') && [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED].includes(dataForm.status);
    }
})

// 提交审核按钮显示条件
const showSubmitButton = computed(() => {
    const hasSubmitPermission = hasPermission('content:create') || hasPermission('content:update');
    if (!hasSubmitPermission) return false;

    // 新增模式：总是显示
    if (!props.id) return true;

    // 编辑模式：只有草稿和驳回状态显示提交按钮
    const allowedStatuses = [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED];
    return allowedStatuses.includes(dataForm.status)
})

// 发布按钮显示条件
const showPublishButton = computed(() => {
    if (!hasPermission('content:publish')) return false;

    // 新增模式：总是显示
    if (!props.id) return true;

    // 编辑模式：只有草稿和驳回状态显示发布按钮
    const allowedStatuses = [ARTICLE_STATUS.DRAFT, ARTICLE_STATUS.REJECTED];
    return allowedStatuses.includes(dataForm.status);
});

// ==================== 正文图片上传（编辑器内插入） ====================
// md-editor-v3 的图片上传回调：返回图片 URL 数组
const onUploadImg = async (files, callback) => {
    const urls = await Promise.all(
        files.map((file) => {
            return new Promise((resolve) => {
                // TODO: 换成真实上传接口，参考：
                // const formData = new FormData()
                // formData.append('file', file)
                // uploadSer._uploadImg(formData).then(res => resolve(res.data.url))

                // 临时预览：本地 objectURL，刷新页面后失效，仅用于联调
                resolve(URL.createObjectURL(file))
            })
        })
    )
    callback(urls)
}

// ==================== 封面图上传（表单字段） ====================
// 上传图片函数
const uploadImage = async () => {
    if (!fileObj) return null

    try {
        const formData = new FormData()
        formData.append('file', fileObj.raw)
        formData.append('fileId', fileObj.uid)

        // const response = await uploadSer._uploadImg(formData)
        // // 根据您的 API 返回结构调整
        // return response.data?.url || response.url || null
    } catch (error) {
        console.error('图片上传失败:', error)
        throw error // 重新抛出错误让调用方处理
    }
}

// 文件上传处理函数
const handleExceed = (files) => {
    uploadObj.value.clearFiles()
    uploadObj.value.handleStart(files[0])
}

const onChangeByPicture = (file) => {

    //截取文件的后缀，判断文件类型
    const fileExt = file.name.replace(/.+\./, "").toLowerCase();

    //计算文件的大小
    const isLt5M = file.size / 1024 / 1024 < 0.5; //这里做文件大小限制
    //如果大于500kb
    if (!isLt5M) {
        ElMessage({ type: 'warning', message: '上传文件大小不能超过 500kb!' });
        return false;
    }

    //如果文件类型不在允许上传的范围内
    const isFileExt = fileType.includes(fileExt);
    if (!isFileExt) {
        ElMessage({
            message: `不能上传${fileExt}类型的文件`,
            type: 'warning',
        })
        return false;
    }
    dataForm.img_url = file.url;
    fileObj = file;

    return isFileExt;
}

// 移除图片
const removeCoverImage = () => {
    dataForm.img_url = ''
    fileObj = null
    if (uploadObj.value) {
        uploadObj.value.clearFiles()
    }
}

// ==================== 其他方法 ====================
// 权限检查函数 - 基于角色权限映射
const hasPermission = (permission) => {
    const userPermissions = rolePermissions[currentUserRoleId.value] || []
    return userPermissions.includes(permission)
}
//表单提交
const performSubmit = async (targetStatus) => {
    try {
        // 1. 上传封面图（如果有新图片）
        let imageUrl = dataForm.img_url;
        if (fileObj && fileObj.raw) {
            imageUrl = await uploadImage();
            if (imageUrl) {
                dataForm.img_url = imageUrl;
            }
        }

        // 2. 显示确认信息
        const { confirmMessage, operationName } = getConfirmMessage(targetStatus);
        await ElMessageBox.confirm(confirmMessage, `${operationName}文章`, { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning', })

        // 3. 提交数据（dataForm.content 此时是 Markdown 字符串）
        const { id } = props;
        await (id ? articleSer._update(dataForm) : articleSer._create(dataForm));

        // 4. 提交成功后设置状态
        dataForm.status = targetStatus;
        ElMessage({ message: `${id ? '更新' : '创建'}成功`, type: "success", });

    } catch (error) {
        console.log('提交失败:', error);
    }
}
// 获取确认消息
const getConfirmMessage = (targetStatus) => {
    let confirmMessage = '', operationName = '';

    if (!props.id) {
        // 新增模式
        operationName = '创建'
        switch (targetStatus) {
            case ARTICLE_STATUS.PUBLISHED:
                confirmMessage = '确定要创建并发布这篇文章吗？'
                break
            case ARTICLE_STATUS.PENDING:
                confirmMessage = '确定要创建并提交审核这篇文章吗？'
                break
            default:
                confirmMessage = '确定要保存为草稿吗？'
        }
    } else {
        // 编辑模式
        operationName = '更新'
        switch (targetStatus) {
            case ARTICLE_STATUS.PUBLISHED:
                confirmMessage = '确定要发布这篇文章吗？'
                break
            case ARTICLE_STATUS.PENDING:
                // 根据原始状态显示不同文案
                confirmMessage = dataForm.status === ARTICLE_STATUS.REJECTED ? '确定要重新提交审核这篇文章吗？' : '确定要提交审核这篇文章吗？';
                break
            default:
                confirmMessage = '确定要保存更改吗？'
        }
    }

    return { confirmMessage, operationName }
}
//获取状态
const getStatusTagType = () => {
    return STATUS_CONFIG[dataForm.status]?.type || 'info';
}
const getStatusText = () => {
    return STATUS_CONFIG[dataForm.status]?.text || '未知';
}
const getStatusTips = () => {
    return STATUS_CONFIG[dataForm.status]?.tip || '';
}
//重置表单
const resetForm = () => {
    // 重置数据表单
    Object.assign(dataForm, {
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
    });
    // 清除图片文件
    fileObj = null;
    // 重置验证
    formRef.value?.resetFields();
};

</script>

# 安装
yarn add md-editor-v3@^7.1.0

# 移除 wangeditor（如果不再用）
yarn remove @wangeditor/editor @wangeditor/editor-for-vue