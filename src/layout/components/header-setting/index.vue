<template>
    <el-tooltip effect="dark" content="系统设置" placement="bottom">
        <el-button class="btn-text can-hover" text @click="handleClick">
            <hc-icon name="gear" style="font-size: 20px" />
        </el-button>
    </el-tooltip>
</template>

<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

const handleClick = () => {
    router.push({
        name: "setting",
    });
};
</script>
