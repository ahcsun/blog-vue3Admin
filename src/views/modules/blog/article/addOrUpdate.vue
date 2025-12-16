<template>
  <hc-container v-loading="isLoadingRef">
    <el-form ref="formRef" :model="dataForm" :rules="rules" label-width="120px">
      <el-form-item label="标题" prop="title">
        <el-input v-model="dataForm.title" />
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input v-model="dataForm.description" />
      </el-form-item>
      <el-form-item label="SEO关键字" prop="seo_keyword">
        <el-input v-model="dataForm.seo_keyword" />
      </el-form-item>
      <el-form-item label="封面图">
        <el-upload
          class="avatar-uploader"
          ref="uploadObj"
          accept=".jpg,.jpeg,.png"
          action="none"
          :limit="1"
          list-type="picture"
          :show-file-list="false"
          :auto-upload="false"
          :on-exceed="handleExceed"
          :on-change="onChangeByPicture"
        >
          <img
            v-if="dataForm.img_url"
            width="80"
            height="80"
            :src="dataForm.img_url"
            class="avatar"
          />
          <i v-else class="el-icon-plus avatar-uploader-icon" />
          <template #tip>
            <div class="el-upload__tip">
              jpg/png/jpeg files with a size less than 500kb
            </div>
          </template>
        </el-upload>
      </el-form-item>
      <el-form-item label="展示" prop="status">
        <el-radio-group v-model="dataForm.status">
          <el-radio :label="1">显示</el-radio>
          <el-radio :label="0">隐藏</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="分类" prop="category_id">
        <el-select v-model="dataForm.category_id" placeholder="请选择分类">
          <el-option
            v-for="item in categoryListRef"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="排序" prop="sort_order">
        <el-input v-model="dataForm.sort_order" />
      </el-form-item>
      <el-form-item label="内容" prop="content">
        <!-- <Toolbar
          class="toolbar-wrap"
          :editor="editorRef"
          :defaultConfig="toolbarConfig"
          :mode="mode"
        />
        <Editor
          style="height: 500px"
          class="editor-wrap"
          v-model="dataForm.content"
          :defaultConfig="editorConfig"
          :mode="mode"
          @onCreated="handleCreated"
        /> -->
      </el-form-item>
    </el-form>
    <el-row justify="end">
      <el-button @click="resetForm('dataForm')">重置</el-button>
      <el-button type="primary" @click="submitForm('dataForm')"
        >立即创建</el-button
      >
    </el-row>
  </hc-container>
</template>

<script setup>
import {
  reactive,
  ref,
  onBeforeUnmount,
  shallowRef,
  onMounted,
  nextTick,
} from "vue";
import { categorySer } from "@/API/blog/index.js";
import { ElMessage } from "element-plus";
import { itemInArr } from "@/libs/validate.js";
import { useRoute } from "vue-router";

const route = useRoute();

let isLoadingRef = ref(false),
  formRef = ref(null),
  uploadObj = ref(null),
  dataForm = reactive({
    title: "",
    description: "",
    img_url: "",
    seo_keyword: "",
    status: 1,
    sort_order: 1,
    admin_id: "",
    category_id: "",
    content: "",
  }),
  rules = reactive({
    title: [{ required: true, message: "请输入文章标题", trigger: "blur" }],
    description: [
      { required: true, message: "请输入文章描述", trigger: "blur" },
    ],
    seo_keyword: [
      { required: true, message: "请输入 SEO 关键字", trigger: "blur" },
    ],
    status: [{ required: true, message: "请输入展示状态", trigger: "blur" }],
    sort_order: [
      { required: true, message: "请输入文章排序", trigger: "blur" },
    ],
    category_id: [{ required: true, message: "请选择分类", trigger: "blur" }],
    content: [{ required: true, message: "请输入文章内容", trigger: "blur" }],
  }),
  categoryListRef = ref([]);
  //toolbarConfig = {},
  //editorConfig = { placeholder: "请输入内容..." },
  //mode = "simple"; // 或 'simple';

// 编辑器实例，必须用 shallowRef
// const editorRef = shallowRef();

const getCategoryList = async () => {
    isLoadingRef.value = true;
    categoryListRef.value = (await categorySer._getData()).data;
    isLoadingRef.value = false;
  },
  handleExceed = (files) => {
    uploadObj.value.clearFiles();
    uploadObj.value.handleStart(files[0]);
  },
  onChangeByPicture = (file) => {

    // 判断文件大小是否小于500kb
    if (file.size / 1024 / 1024 > 0.5) {
      ElMessage({
        message: "上传头像图片大小不能超过 500KB!",
        type: "warning",
      });
      return false;
    }

    // 验证文件类型
    var fileType = file.name.substring(file.name.lastIndexOf('.') + 1);
    const extension = fileType === 'jpeg' || fileType === 'png' || fileType === 'jpg';
    if (!extension) {
        ElMessage({
            message: "上传头像图片只能是 JPG/PNG 格式!",
            type: "warning",
        });
      return extension;
    }
    dataForm.img_url = file.url;
    console.log("file========>", file.raw)
    
  },
  handleCreated = (editor) => {
    editorRef.value = editor; // 记录 editor 实例，重要！
  },
  submitForm = () => {
    formRef.value.validate(async (valid) => {
      if (!valid) return;

      var formdata = new FormData();
    //   formdata.append("errorpagefile", errorpagefile);
    });
  };

// 组件销毁时，也及时销毁编辑器
onBeforeUnmount(() => {
//   const editor = editorRef.value;
//   if (editor == null) return;
//   editor.destroy();
});

if (route.params.id) {
   //编辑
} else {
  // 新增
  getCategoryList();
}

</script>

<style scoped>
.toolbar-wrap {
  border-top: 1px solid #ccc;
  border-left: 1px solid #ccc;
  border-right: 1px solid #ccc;
}
.editor-wrap {
  width: 100%;
  border: 1px solid #ccc;
  overflow-y: hidden;
}
</style>