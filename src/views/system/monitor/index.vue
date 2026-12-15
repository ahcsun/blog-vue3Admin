<template>
  <hc-container v-loading="loading">
    <el-row type="flex" align="middle" class="hc-mb">
      <h2 class="page-title hc-mr-15">系统监控</h2>
      <el-button @click="load">刷新</el-button>
    </el-row>

    <el-row :gutter="16">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-label">数据库</div>
          <div class="stat-value">
            <el-tag :type="monitor.database?.status === 'ok' ? 'success' : 'danger'">
              {{ monitor.database?.status || "-" }}
            </el-tag>
          </div>
          <div class="stat-desc">连接耗时 {{ monitor.database?.latency_ms ?? "-" }} ms</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-label">运行时长</div>
          <div class="stat-value">{{ uptimeText }}</div>
          <div class="stat-desc">Node {{ monitor.server?.node_version || "-" }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-label">进程内存</div>
          <div class="stat-value">{{ monitor.server?.memory?.heap_used_mb ?? "-" }} MB</div>
          <div class="stat-desc">RSS {{ monitor.server?.memory?.rss_mb ?? "-" }} MB</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-label">系统负载</div>
          <div class="stat-value">{{ loadText }}</div>
          <div class="stat-desc">CPU {{ monitor.server?.os?.cpu_count ?? "-" }} 核</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="hc-mt">
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>主机</template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="主机名">{{ monitor.server?.os?.hostname || "-" }}</el-descriptions-item>
            <el-descriptions-item label="平台">{{ monitor.server?.platform || "-" }}</el-descriptions-item>
            <el-descriptions-item label="PID">{{ monitor.server?.pid || "-" }}</el-descriptions-item>
            <el-descriptions-item label="系统内存">
              {{ monitor.server?.os?.free_mem_mb ?? "-" }} / {{ monitor.server?.os?.total_mem_mb ?? "-" }} MB
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>数据量</template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="文章">{{ monitor.counts?.articles ?? "-" }}</el-descriptions-item>
            <el-descriptions-item label="评论">{{ monitor.counts?.comments ?? "-" }}</el-descriptions-item>
            <el-descriptions-item label="用户">{{ monitor.counts?.users ?? "-" }}</el-descriptions-item>
            <el-descriptions-item label="检查时间">{{ monitor.checked_at || "-" }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </hc-container>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { sysSystemService } from "@/API/system.js";

const loading = ref(false);
const monitor = reactive({});
let timer = null;

const uptimeText = computed(() => {
  const seconds = Number(monitor.server?.uptime_seconds || 0);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h} 小时 ${m} 分`;
});

const loadText = computed(() => {
  const load = monitor.server?.os?.load_avg || [];
  return load.length ? load.map((n) => Number(n).toFixed(2)).join(" / ") : "-";
});

async function load() {
  loading.value = true;
  try {
    const res = await sysSystemService.getMonitor();
    Object.assign(monitor, res.data || {});
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  load();
  timer = setInterval(load, 15000);
});

onBeforeUnmount(() => clearInterval(timer));
</script>

<style scoped lang="scss">
.page-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 6px;
}

.stat-desc {
  font-size: 12px;
  color: #909399;
}
</style>
