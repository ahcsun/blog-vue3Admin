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
          <el-tree-select v-model="dataForm.p_id" :data="categoryTreeOptions" :props="{ value: 'id', label: 'name'}" check-strictly placeholder="请选择父级分类（不选则为顶级分类）" style="width: 100%" clearable />
        </el-form-item>
      </div>
      <el-form-item label="排序" prop="sort_order">
        <el-input v-model.number="dataForm.sort_order" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visibleRef = false">取消</el-button>
      <el-button type="primary" @click="submitForm">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { nextTick, reactive, ref } from "vue";
import { ElMessageBox } from 'element-plus'
import { categorySer } from '@/API/blog/index.js'

const props = defineProps({
    categoryTreeOptions: {
        type: Array,
        default: () => [],
    }
})

var visibleRef = ref(true),
  isSubcategoryRef = ref(false),
  parentCategoryNameRef = ref(''),
  formRef = ref(null),
  dataForm = reactive({
    id: null,
    name: '',
    p_id: '',
    sort_order: 1
  }),
  rules = reactive({
    name: [{ required: true, trigger: "blur" }],
    sort_order: [{ required: true, trigger: "blur" }],
  }),
  emit = defineEmits(['closeDrawer']);

const init = async (params = { id: null, name: '', sort_order: 1 }, { isSubcategory = false, parentCategoryName = '' }) => {
  visibleRef.value = true;
  await nextTick();
  formRef.value.resetFields();
  isSubcategoryRef.value = isSubcategory;
  parentCategoryNameRef.value = parentCategoryName;
  for (var key of Object.keys(params)) {
    if (dataForm.hasOwnProperty(key)) {
      dataForm[key] = params[key]
    }
  }
},
  submitForm = () => {
    formRef.value.validate(async (valid) => {
      if (!valid) return;
      const { id } = dataForm;
      try {
        await (id ? categorySer._update(dataForm) : categorySer._create(dataForm));
        ElMessageBox.confirm(`${id ? '更新' : '创建'}成功，是否退出${id ? '编辑' : '新增'}分类页面`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "success",
        }).then(() => {
          emit("closeDrawer");
          visibleRef.value = false;
        }).catch(() => emit("closeDrawer"));
      } catch (err) {
        throw new Error(err);
      }
    });
  }

defineExpose({
  init,
});
</script>