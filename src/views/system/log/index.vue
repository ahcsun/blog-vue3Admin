<template>
  <hc-container v-loading="loading">
    <el-row type="flex" class="hc-mb" justify="space-between" align="middle">
      <div class="flex-def flex-wrap">
        <el-select v-model="query.method" placeholder="方法" clearable class="hc-mr-10" style="width: 110px;">
          <el-option label="POST" value="POST" />
          <el-option label="PUT" value="PUT" />
          <el-option label="DELETE" value="DELETE" />
        </el-select>
        <el-input v-model.trim="query.path" placeholder="路径" clearable class="hc-mr-10" style="width: 180px;" />
        <el-input v-model.trim="query.username" placeholder="用户名" clearable class="hc-mr-10" style="width: 140px;" />
        <el-input v-model.trim="query.status" placeholder="状态码" clearable class="hc-mr-10" style="width: 110px;" />
        <el-button @click="search">搜索</el-button>
      </div>
      <el-button v-if="canClear" type="danger" plain @click="clearLogs">清空日志</el-button>
    </el-row>

    <el-table :data="list" border>
      <el-table-column prop="created_at" label="时间" width="180" />
      <el-table-column prop="username" label="用户" width="120" />
      <el-table-column prop="method" label="方法" width="90" align="center" />
      <el-table-column prop="path" label="路径" min-width="260" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status >= 400 ? 'danger' : 'success'">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="duration_ms" label="耗时(ms)" width="100" align="center" />
      <el-table-column prop="ip" label="IP" width="140" />
    </el-table>

    <div class="hc-mt hc-clearfix">
      <hc-pagination v-model:page="query.page" v-model:limit="query.page_size" :total="total" @current="load" />
    </div>
  </hc-container>
</template>

<script setup>
import { reactive, ref, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { sysSystemService } from "@/API/system.js";
import { hasPermission } from "@/store/modules/permission.js";
import hcPagination from "@/views/modules/components/hcPagination.vue";

const loading = ref(false);
const list = ref([]);
const total = ref(0);
const canClear = hasPermission("system:logs");
const query = reactive({ page: 1, page_size: 20, method: "", path: "", username: "", status: "" });

async function load() {
  loading.value = true;
  try {
    const res = await sysSystemService.getLogs({ ...query });
    list.value = res.data?.list || [];
    total.value = res.data?.meta?.total || 0;
  } finally {
    loading.value = false;
  }
}

function search() {
  query.page = 1;
  load();
}

function clearLogs() {
  ElMessageBox.confirm("确定清空所有操作日志吗？", "提示", { type: "warning" })
    .then(async () => {
      await sysSystemService.clearLogs();
      ElMessage.success("已清空");
      load();
    })
    .catch((error) => {
      if (error !== "cancel") console.error("清空日志失败:", error);
    });
}

onMounted(load);
</script>
