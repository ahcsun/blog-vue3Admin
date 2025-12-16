<template>
    <el-tooltip effect="dark" content="系统监控" placement="bottom">
        <el-button class="btn-text can-hover" text @click="handleClick">
            <hc-icon name="desktop" style="font-size: 16px" />
        </el-button>
    </el-tooltip>
</template>

<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

const handleClick = () => {
    router.push({
        name: "monitor",
    });
};
</script>