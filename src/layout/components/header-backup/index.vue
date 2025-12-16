<template>
    <el-tooltip effect="dark" content="系统备份" placement="bottom">
        <el-button class="btn-text can-hover" text @click="handleClick">
            <hc-icon name="server" style="font-size: 17px" />
        </el-button>
    </el-tooltip>
</template>

<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

const handleClick = () => {
    router.push({
        name: "backup",
    });
};
</script>