<template>
    <hc-container>
        <!-- 表单查询 -->
        <el-row type="flex" class="hc-mb row-form-search" justify="space-between" align="middle">
            <div>
                <label>状态</label>
                <el-select class="hc-mr-15" v-model="dataForm.status" placeholder="请选择状态" clearable>
                    <el-option label="隐藏" value="0" />
                    <el-option label="正常" value="1" />
                </el-select>

                <label>分类</label>
                <el-select class="hc-mr-15" v-model="dataForm.category_id" placeholder="请选择分类" clearable>
                    <el-option v-for="item in categoryListRef" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>

                <label>标题</label>
                <el-input v-model.trim="dataForm.keyword" placeholder="文章名称" class="input hc-mr-15" clearable />
                <el-button @click="getData">搜索</el-button>
            </div>
            <div>
                <el-button type="primary" @click="addOrUpdateByRouter()">新增</el-button>
            </div>
        </el-row>
        <!-- 表格 显示 -->
        <el-table :header-cell-style="headercellStyle" :data="tableDataRef" border>
            <el-table-column label="ID" width="80" align="center" prop="id" />
            <el-table-column label="标题" min-width="300" align="center" prop="title" show-overflow-tooltip />
            <el-table-column label="封面图" width="200" align="center">
                <template #default="scope">
                    <img :src="scope.row.img_url" width="50" height="50" :alt="scope.row.title" />
                </template>
            </el-table-column>
            <el-table-column label="作者" min-width="120" align="center">
                <template #default="scope">
                    {{ scope.row.admin_info.nickname }}
                </template>
            </el-table-column>
            <el-table-column label="分类" min-width="120" align="center">
                <template #default="scope">
                    {{ scope.row.category_info && scope.row.category_info.name }}
                </template>
            </el-table-column>
            <el-table-column label="创建时间" min-width="180" align="center" prop="created_at" />
            <el-table-column label="描述" min-width="500" align="center" prop="description" show-overflow-tooltip />
            <el-table-column label="喜欢数量" min-width="150" align="center" prop="favorite_num" />
            <el-table-column label="SEO关键字" min-width="300" align="center" prop="seo_keyword" show-overflow-tooltip />
            <el-table-column label="排序" align="center" prop="sort_order" />
            <el-table-column class-name="status-col" label="状态" align="center">
                <template #default="{ row }">
                    <el-tag :type="statusFilter(row.status)">{{ statusFilterText(row.status) }}</el-tag>
                </template>
            </el-table-column>
            <el-table-column fixed="right" width="180" label="操作" align="center">
                <template #default="scope">
                    <el-button type="primary" @click="addOrUpdateByRouter(scope.row.id)">编辑</el-button>
                    <el-button @click="tableUtilRef.deleteHandle(scope.row.id)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
       <!-- 分页 -->
        <div class="hc-mt hc-clearfix">
            <hc-Pagination 
              :limit="dataForm.limit" 
              :page="dataForm.page" 
              :total="totalRef" 
              @current="getData"
            />
        </div>
    </hc-container>
</template>

<script setup>
import { ref, reactive } from "vue";
import { useRouter } from "vue-router";
import TableUtilRef from "@/libs/table.js";
import { categorySer, articleSer } from "@/API/blog/index.js";
import hcPagination from "../../components/hcPagination.vue"

const router = useRouter()

let dataForm = reactive({
    page: 1,
    limit: 10,
    status: "",
    category_id:"",
    keyword: ""
}),
    categoryListRef = ref([]),
    tableDataRef = ref([]),
    totalRef = ref(0);

const getData = () => {
    loading.value = true;
    articleSer._getData(dataForm).then(({ data }) => {
        tableDataRef.value = data.rows;
        totalRef.value = data.meta.total;
        loading.value = false;
    });
},
getCategoryList = async () => {
    const res = await categorySer._getData();
    categoryListRef.value = res.data;
},
addOrUpdateByRouter = (id) => {
    router.push({
        name: "blog-article-addOrEdit",
        params: {
            id: id ? String(id) : null,
        },
    });
};

const tableUtilRef = new TableUtilRef({
    fns: {
        getData,
    },
    mixinViewModuleOptions: {
        deleteURL: "/article/del",
    }
}),
{ loading, pageRef, limitRef, headercellStyle, addOrUpdate, addOrUpdateVisible, statusFilter, statusFilterText } = tableUtilRef;


getData();
getCategoryList();

</script>