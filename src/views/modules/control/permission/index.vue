<template>
  <hc-container v-loading="loading">
    <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
      <div>
        <label>名称</label>
        <el-input v-model.trim="dataForm.name" placeholder="权限名称" class="hc-mr-15" clearable style="width: 160px" />
        <label>模块</label>
        <el-select class="hc-mr-15" v-model="dataForm.module" placeholder="请选择模块" clearable style="width: 140px">
          <el-option label="用户" value="user" />
          <el-option label="博客" value="blog" />
          <el-option label="分类" value="category" />
          <el-option label="内容" value="content" />
          <el-option label="访问控制" value="access" />
          <el-option label="系统" value="system" />
        </el-select>
        <el-button @click="searchDataHandle">搜索</el-button>
      </div>
      <div>
        <el-tag type="info">权限目录只读，权限代码由后端代码维护</el-tag>
      </div>
    </el-row>
    <el-table
      :header-cell-style="headercellStyle"
      :data="tableDataRef"
      row-key="id"
      :tree-props="{ children: 'children' }"
      default-expand-all
      border
      style="table-layout: fixed; width: 100%"
    >
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="name" label="名称" align="left" />
      <el-table-column prop="code" label="权限代码" align="center" />
      <el-table-column prop="module" label="模块" align="center" width="100" />
      <el-table-column class-name="status-col" label="类型" align="center" width="120">
        <template #default="{ row }">
          <el-tag :type="row.isCategory ? 'warning' : 'success'">
            {{ row.isCategory ? '分类' : '权限' }}
          </el-tag>
          <el-tag v-if="row.isSystem" class="hc-ml-5" type="info">内置</el-tag>
        </template>
      </el-table-column>
      <el-table-column fixed="right" label="操作" width="120" align="center">
        <template #default>
          <span class="text-desc">只读</span>
        </template>
      </el-table-column>
    </el-table>
  </hc-container>
</template>

<script setup>
import { ref, reactive } from "vue";
import TableUtilRef from "@/libs/table.js";
import { sysPermissionService } from "@/API/system.js";

let dataForm = reactive({
  name: "",
  module: "",
}),
  tableDataRef = ref([]);

const getData = async () => {
  loading.value = true;
  try {
    const res = await sysPermissionService.getTree();
    let tree = res.data || [];
    if (dataForm.name || dataForm.module) {
      // 选中“博客”时，应展示博客下的分类/内容全部子权限，而不是只匹配 module=blog 的根节点
      const filterTree = (nodes, moduleInherited = false) => {
        const result = [];
        for (const n of nodes) {
          const moduleMatched =
            !dataForm.module || moduleInherited || n.module === dataForm.module;
          const nameMatched = !dataForm.name || n.name.includes(dataForm.name);
          const childModuleInherited =
            moduleInherited ||
            (!!dataForm.module && !moduleInherited && n.module === dataForm.module);
          const children = n.children?.length
            ? filterTree(n.children, childModuleInherited)
            : [];
          if ((moduleMatched && nameMatched) || children.length) {
            result.push({ ...n, children });
          }
        }
        return result;
      };
      tree = filterTree(tree);
    }
    const clean = (nodes) => {
      nodes.forEach(n => {
        if (n.children?.length) clean(n.children);
        else delete n.children;
      });
    };
    clean(tree);
    tableDataRef.value = tree;
  } finally {
    loading.value = false;
  }
},
searchDataHandle = () => {
  getData();
}

const tableUtilRef = new TableUtilRef({
  fns: {
    getData,
  },
  mixinViewModuleOptions: {
    delFormat: "/permission",
  }
}),
  { loading, headercellStyle } = tableUtilRef;

getData();
</script>