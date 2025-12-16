<template>
   <hc-container>
      <h2 class="page-title">
         <i class="fas fa-desktop"></i>
         系统监控
      </h2>

      <div class="card">
         <h3 style="margin-bottom: 15px;">性能监控</h3>
         <div class="chart-container">
            <div class="chart-placeholder">
               <i class="fas fa-chart-line" style="font-size: 48px; display: block; margin-bottom: 10px;"></i>
               性能监控图表区域
            </div>
         </div>
      </div>

      <div class="card">
         <h3 style="margin-bottom: 15px;">服务状态</h3>
         <el-table :data="serviceStatus" style="width: 100%">
            <el-table-column prop="name" label="服务名称"></el-table-column>
            <el-table-column prop="status" label="状态">
               <template #default="scope">
                  <el-tag v-if="scope.row.status === 'running'" type="success">运行中</el-tag>
                  <el-tag v-else-if="scope.row.status === 'warning'" type="warning">警告</el-tag>
                  <el-tag v-else type="danger">停止</el-tag>
               </template>
            </el-table-column>
            <el-table-column prop="cpu" label="CPU使用率"></el-table-column>
            <el-table-column prop="memory" label="内存使用率"></el-table-column>
            <el-table-column label="操作">
               <template #default="scope">
                  <el-button size="small" @click="restartService(scope.row)">重启</el-button>
                  <el-button size="small" type="danger" @click="stopService(scope.row)">停止</el-button>
               </template>
            </el-table-column>
         </el-table>
      </div>
   </hc-container>
</template>

<script setup>
import { ref } from 'vue';
// 系统管理数据
const serviceStatus = ref([
   { name: 'Web服务器', status: 'running', cpu: '15%', memory: '32%' },
   { name: '数据库服务', status: 'running', cpu: '42%', memory: '68%' },
   { name: '缓存服务', status: 'warning', cpu: '78%', memory: '45%' },
   { name: '文件服务', status: 'running', cpu: '8%', memory: '12%' },
   { name: '消息队列', status: 'running', cpu: '22%', memory: '28%' }
]);

const restartService = (service) => {
   ElMessage.success(`正在重启服务: ${service.name}`);
};

const stopService = (service) => {
   ElMessageBox.confirm(`确定停止服务 "${service.name}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
   }).then(() => {
      ElMessage.success(`服务 ${service.name} 已停止`);
   });
};

</script>

<style>
.page-title i {
   margin-right: 10px;
   color: #409eff;
   font-size: 20px;
   font-weight: 600;
   margin-bottom: 20px;
   color: #303133;
}

.card {
   background-color: #fff;
   border-radius: 4px;
   border: 1px solid #e4e7ed;
   padding: 20px;
   margin-bottom: 20px;
}
</style>