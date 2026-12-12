<template>
  <hc-container v-loading="loading">
    <!-- 表单查询 -->
    <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
      <div>
        <label>用户名</label>
        <el-input v-model.trim="dataForm.username" placeholder="用户名" class="hc-mr-15" clearable style="width: 160px" />
        <label>邮箱</label>
        <el-input v-model.trim="dataForm.email" placeholder="邮箱" class="hc-mr-15" clearable style="width: 180px" />
        <label>状态</label>
        <el-select class="hc-mr-15" v-model="dataForm.status" placeholder="请选择状态" clearable style="width: 120px">
          <el-option label="正常" :value="1" />
          <el-option label="禁用" :value="0" />
        </el-select>
        <el-button @click="searchDataHandle">搜索</el-button>
      </div>
      <div>
        <el-button v-if="hasPermission('user:create')" type="primary" @click="tableUtilRef.addOrUpdateHandle()">新增</el-button>
      </div>
    </el-row>
    <!-- 表格查询 -->
    <el-table :header-cell-style="headercellStyle" :data="tableDataRef" border style="table-layout: fixed; width: 100%">
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="username" label="用户名" align="center" />
      <el-table-column prop="email" label="邮箱" align="center" />
      <el-table-column label="角色" align="center">
        <template #default="{ row }">
          <el-tag v-for="r in (row.roles || [])" :key="r.id" class="hc-mr-5">{{ r.name }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column class-name="status-col" label="状态" align="center" width="100">
        <template #default="{ row }">
          <el-tag :type="statusFilter(row.status)">{{ statusFilterText(row.status, { 0: '禁用', 1: '正常' }) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column fixed="right" label="操作" width="250" align="center">
        <template #default="{ row }">
          <el-button v-if="hasPermission('user:update') && !isSuperAdminRow(row)" type="primary" @click="tableUtilRef.addOrUpdateHandle(row)">配置</el-button>
          <icon-button v-if="hasPermission('user:delete') && !isSuperAdminRow(row)" @confirm="tableUtilRef.deleteHandle(row.id)" />
        </template>
      </el-table-column>
    </el-table>
    <!-- 新增或编辑 -->
    <add-update v-if="addOrUpdateVisible" ref="addOrUpdateRef" @closeDrawer="getData" />
  </hc-container>
</template>

<script setup>
import { SUPER_ADMIN_CODE } from "@/constants/role.js";
import { ref, reactive } from "vue";
import TableUtilRef from "@/libs/table.js";
import { sysUserService } from "@/API/system.js";
import addUpdate from "./popup/addOrUpdate.vue";
import iconButton from "../../components/iconButton.vue";
import { hasPermission } from "@/store/modules/permission.js";



let dataForm = reactive({
  username: "",
  email: "",
  status: "",
}),
  tableDataRef = ref([]);

// 获取表格数据
const isSuperAdminRow = (row) =>
  (row.roles || []).some((role) => role && role.code === SUPER_ADMIN_CODE);

const getData = () => {
  loading.value = true;
  sysUserService.getList({ page: 1, page_size: 10, ...dataForm }).then((res) => {
    tableDataRef.value = res.data?.rows || [];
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
    getPublicURL: "/user",
    delFormat: "path"
  }
}),
  { loading, headercellStyle, addOrUpdateRef, addOrUpdateVisible, statusFilter, statusFilterText } = tableUtilRef;

getData();
</script>