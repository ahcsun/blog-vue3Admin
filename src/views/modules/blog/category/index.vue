<template>
    <hc-container v-loading="loading">
        <!-- 表单查询 -->
        <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
            <div>
                <label>名称</label>
                <el-input v-model.trim="dataForm.name" placeholder="分类名称" class="input hc-mr-15" clearable />
                <el-button @click="searchDataHandle">搜索</el-button>
                <el-button @click="expandAll"> {{ expandRowKeysRef.length ? '折叠' : '展开' }}全部</el-button>
            </div>
            <div>
                <el-button type="primary" @click="tableUtilRef.addOrUpdateHandle()">新增</el-button>
            </div>
        </el-row>
        <!-- 表格查询 -->
        <el-table row-key="id" :expand-row-keys="expandRowKeysRef" :header-cell-style="headercellStyle"
            :data="categoryTableData" border>
            <el-table-column type="index" label="ID" width="80" align="center">
                <template #default="{ row }"> {{ row.id }} </template>
            </el-table-column>
            <el-table-column label="分类名称" min-width="300">
                <template #default="{ row }">
                    <span class="hc-mr-10">{{ row.name }}</span>
                    <el-tag v-if="row.children && row.children.length" size="small" effect="light">
                        {{ row.children.length }} 个子类
                    </el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="sort_order" label="排序" align="center" />
            <el-table-column prop="articleCount" label="文章数量" align="center" />
            <el-table-column fixed="right" label="操作" width="250">
                <template #default="{ row }">
                    <el-button v-if="hasPermission('category:create')" size="small" type="primary" plain @click="handleAddSub(row)">添加子类</el-button>
                    <el-button v-if="hasPermission('category:update')" size="small" type="primary" @click="tableUtilRef.addOrUpdateHandle(row)">编辑</el-button>
                    <icon-button v-if="hasPermission('category:delete')" :isDisabled="row.articleCount > 0" size="small" @confirm="tableUtilRef.deleteHandle(row.id)" />
                    <el-tooltip v-if="hasPermission('category:delete') && row.articleCount > 0" :content="`该分类下有 ${row.articleCount} 篇文章，无法删除`" placement="top">
                        <el-icon class="hc-ml-5" style="vertical-align: -3px; color: #c0c4cc">
                            <Warning />
                        </el-icon>
                    </el-tooltip>
                </template>
            </el-table-column>
        </el-table>
        <!-- 新增或编辑 -->
        <add-update :category-tree-options="categoryTableData" v-if="addOrUpdateVisible" ref="addOrUpdateRef" @closeDrawer="getData" />
    </hc-container>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { Warning } from '@element-plus/icons-vue'
import TableUtilRef from "@/libs/table.js";
import { categorySer } from "@/API/blog/index.js";
import addUpdate from "./popup/addOrUpdate.vue";
import iconButton from "../../components/iconButton.vue";
import { userState } from "@/store/modules/user.js";

const expandRowKeysRef = ref([]);

let dataForm = reactive({
    name: "",
}),
    tableDataRef = ref([]);

// 计算属性：构建分类树
const categoryTableData = computed(() => {
    const buildTree = (categories, parentId = null) => {
        return categories
            .filter(cat => cat.p_id === parentId)
            .map(cat => {
                const children = buildTree(categories, cat.id)
                return {
                    ...cat,
                    id: String(cat.id),
                    children: children.length > 0 ? children : undefined
                }
            })
            .sort((a, b) => a.sort_order - b.sort_order)
    }
    return buildTree(tableDataRef.value)
})

// 权限检查
const hasPermission = (permission) => userState.info?.permissions?.includes(permission)

const expandAll = () => {
    const allKeys = [];
    const collectKeys = (nodes) => {
        nodes.forEach(node => {
            allKeys.push(node.id)
            if (node.children && node.children.length) {
                collectKeys(node.children)
            }
        })
    }
    if (!expandRowKeysRef.value.length) {
        collectKeys(categoryTableData.value);
    }
    expandRowKeysRef.value = allKeys;
}

// 点击「添加子类」按钮：把父分类名称和 id 一起传给弹窗
const handleAddSub = (row) => {
    tableUtilRef.addOrUpdateHandle(
        undefined,
        {
            isSubcategory: true,
            parentCategoryName: row.name,
            parentCategoryId: Number(row.id),
        }
    )
}

// 获取表格数据（接后端）
const getData = () => {
    loading.value = true;
    categorySer._getData(dataForm).then((res) => {
        tableDataRef.value = res.data || [];
        loading.value = false;
    }).catch(() => {
        loading.value = false;
    });
},
searchDataHandle = () => {
    getData();
}

const tableUtilRef = new TableUtilRef({
    fns: { getData },
    mixinViewModuleOptions: { deleteURL: "/category/del" }
}),
    { loading, headercellStyle, addOrUpdateRef, addOrUpdateVisible } = tableUtilRef;

getData();
</script>