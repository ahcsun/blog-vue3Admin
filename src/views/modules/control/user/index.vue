<template>
  <hc-container v-loading="loading">
    <!-- 表单查询 -->
    <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
      <div>
        <label>状态</label>
        <el-select class="hc-mr-15" v-model="dataForm.status" placeholder="请选择状态" clearable>
          <el-option label="正常" value="1" />
          <el-option label="禁用" value="0" />
        </el-select>
        <label>角色</label>
        <el-select class="hc-mr-15" v-model="dataForm.status" placeholder="请选择状态" clearable>
          <el-option label="管理员" value="0" />
          <el-option label="普通用户" value="1" />
        </el-select>
        <el-button @click="searchDataHandle">搜索</el-button>
      </div>
      <div>
        <el-button type="primary" @click="tableUtilRef.addOrUpdateHandle()">新增</el-button>
      </div>
    </el-row>
    <!-- 表格查询 -->
    <el-table :header-cell-style="headercellStyle" :data="tableDataRef" border  style="table-layout: fixed; width: 100%">
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="username" label="用户名" align="center" />
      <el-table-column prop="outlook" label="邮箱" align="center" />
      <el-table-column prop="role" label="角色" align="center" />
      <el-table-column class-name="status-col" label="状态" align="center">
        <template #default="{ row }">
          <el-tag :type="statusFilter(row.status)">{{ statusFilterText(row.status, { 0: '禁用', 1: '正常'}) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column fixed="right" label="操作" width="250" align="center">
        <template #default="{ row }">
          <el-button type="primary" @click="tableUtilRef.addOrUpdateHandle(row)">编辑</el-button>
          <icon-button @confirm="tableUtilRef.deleteHandle(row.id)" />
        </template>
      </el-table-column>
    </el-table>
    <!-- 新增或编辑 -->
    <add-update v-if="addOrUpdateVisible" ref="addOrUpdateRef" @closeDrawer="getData" />
  </hc-container>
</template>

<script setup>
import { ref, reactive } from "vue";
import TableUtilRef from "@/libs/table.js";
import { categorySer } from "@/API/blog/index.js";
import addUpdate from "./popup/addOrUpdate.vue";
import iconButton from "../../components/iconButton.vue";

let dataForm = reactive({
  id: "",
  name: "",
  status: "",
}),
  tableDataRef = ref([]);

// 获取表格数据
const getData = () => {
  loading.value = true;
  categorySer._getData(dataForm).then(({ data }) => {
    tableDataRef.value = data;
    loading.value = false;
  });
},
searchDataHandle = () => {
  getData();
}

const tableUtilRef = new TableUtilRef({
  fns: {
    getData,
  },
  mixinViewModuleOptions: {
    deleteURL: "/category/del",
  }
}),
  { loading, headercellStyle, addOrUpdateRef, addOrUpdateVisible, statusFilter, statusFilterText } = tableUtilRef;

getData();
</script>