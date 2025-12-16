<template>
   <el-pagination
        class="hc-fr"
        background
        :current-page="pageRef"
        :page-size="limitRef"
        :total="props.total"
        layout="prev, pager, next"
        @size-change="pageSizeChangeHandle"
        @current-change="pageCurrentChangeHandle">
    </el-pagination>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
    limit: {
        type: Number,
        default: 10
    },
    page: {
        type: Number,
        default: 1
    },
    total: {
        type: Number,
        default: 0
    }
}),
emit = defineEmits(['update:page','update:limit','current'])

let pageRef = ref(props.page),
    limitRef = ref(props.limit);



/**
 *
 * 分页, 每页条数
 * @param {*} val
 * @memberof TableUtilRef
 */
const pageSizeChangeHandle = (val) => {
    pageRef.value = 1
    limitRef.value = val
    emit('update:page',1)
    emit('update:limit',val)
    emit('current')
},

/**
 *
 * 分页, 当前页
 * @param {*} val
 * @memberof TableUtilRef
 */
pageCurrentChangeHandle = (val) => {
    pageRef.value = val
    emit('update:page',val);
    emit('current')
};
</script>