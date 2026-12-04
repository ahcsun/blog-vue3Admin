<template>
  <el-dialog v-model="visibleRef" :title="`${dataForm.id ? '编辑' : isSubcategoryRef ? `在(${parentCategoryNameRef})下添加子分类` : '新增'}`" width="514px">
    <el-form :show-message="false" ref="formRef" :model="dataForm" :rules="rules" label-width="80px">
      <el-form-item label="名称" prop="name">
        <el-input v-model.trim="dataForm.name" />
      </el-form-item>
      <div v-if="!dataForm.id">
        <!-- 父级分类字段 - 只在添加子分类时显示为只读 -->
        <el-form-item label="父级分类" v-if="isSubcategoryRef">
          <el-input :value="parentCategoryNameRef" readonly placeholder="父分类" />
        </el-form-item>
        <!-- 父级分类字段 - 新增顶级分类时可选择 -->
        <el-form-item label="父级分类" prop="p_id" v-else>
          <el-tree-select v-model="dataForm.p_id" :data="categoryTreeOptions" :props="{ value: 'id', label: 'name', children: 'children' }" check-strictly placeholder="请选择父级分类（不选则为顶级分类）" style="width: 100%" clearable />
        </el-form-item>
      </div>
      <el-form-item label="排序" prop="sort_order">
        <el-input v-model.number="dataForm.sort_order" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visibleRef = false">取消</el-button>
      <el-button type="primary" :loading="submittingRef" @click="submitForm">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { nextTick, reactive, ref } from "vue";
import { ElMessageBox, ElMessage } from 'element-plus'
import { categorySer } from '@/API/blog/index.js'

const props = defineProps({
    categoryTreeOptions: {
        type: Array,
        default: () => [],
    }
})

// 弹窗默认关闭
var visibleRef = ref(false),
  submittingRef = ref(false),
  isSubcategoryRef = ref(false),
  parentCategoryNameRef = ref(''),
  parentCategoryIdRef = ref(null), // 添加子分类时，父分类的 id
  formRef = ref(null),
  dataForm = reactive({
    id: null,
    name: '',
    p_id: null,
    sort_order: 1
  }),
  rules = reactive({
    name: [{ required: true, message: '请输入分类名称', trigger: "blur" }],
    sort_order: [{ required: true, message: '请输入排序值', trigger: "blur" }],
  }),
  emit = defineEmits(['closeDrawer']);

// 初始化
// params: { id, name, sort_order, p_id } 编辑时传入
// options: { isSubcategory, parentCategoryName, parentCategoryId } 添加子分类时传入
const init = async (
  params = { id: null, name: '', sort_order: 1, p_id: null },
  { isSubcategory = false, parentCategoryName = '', parentCategoryId = null } = {}
) => {
  visibleRef.value = true;
  await nextTick();
  formRef.value?.resetFields();
  isSubcategoryRef.value = isSubcategory;
  parentCategoryNameRef.value = parentCategoryName;
  parentCategoryIdRef.value = parentCategoryId;

  // 重置 dataForm
  dataForm.id = params.id ?? null;
  dataForm.name = params.name ?? '';
  dataForm.sort_order = params.sort_order ?? 1;
  // 添加子分类时，p_id 直接用父分类 id；否则用参数里的 p_id
  if (isSubcategory) {
    dataForm.p_id = parentCategoryId;
  } else {
    dataForm.p_id = params.p_id ?? null;
  }
}

const submitForm = async () => {
  if (submittingRef.value) return;
  if (!formRef.value) return;
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    submittingRef.value = true;
    const { id } = dataForm;
    // 提交前处理：p_id 空字符串转 null，数字字符串转数字
    const payload = {
      ...dataForm,
      p_id: dataForm.p_id === '' || dataForm.p_id === undefined ? null : Number(dataForm.p_id),
      sort_order: Number(dataForm.sort_order),
    };
    try {
      await (id ? categorySer._update(payload) : categorySer._create(payload));
      ElMessageBox.confirm(`${id ? '更新' : '创建'}成功，是否退出${id ? '编辑' : '新增'}分类页面`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "success",
      }).then(() => {
        emit("closeDrawer");
        visibleRef.value = false;
      }).catch(() => emit("closeDrawer"));
    } catch (err) {
      // 不 throw，避免打断 Vue 生命周期；后端错误已由 catchError 统一处理
      console.error('分类保存失败:', err);
      ElMessage.error(err?.msg || err?.message || '保存失败');
    } finally {
      submittingRef.value = false;
    }
  });
}

defineExpose({
  init,
});
</script>