<template>
    <el-tooltip effect="dark" :content="tooltipContent" placement="bottom">
        <el-button class="btn-text can-hover" text @click="handleClick">
            <el-badge v-if="logLength > 0" :max="99" :value="logLengthError" :is-dot="logLengthError === 0">
                <hc-icon :name="logLengthError === 0 ? 'dot-circle-o' : 'bug'" style="font-size: 20px" />
            </el-badge>
            <hc-icon v-else name="dot-circle-o" style="font-size: 20px" />
        </el-button>
    </el-tooltip>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { logStore } from '@/store/modules/log.js';
import { computed } from "@vue/runtime-core";

const router = useRouter()
const { t } = useI18n()

// computed 不需要导入，直接使用
const logLength = computed(() => logStore.length())
const logLengthError = computed(() => logStore.lengthError())

const tooltipContent = computed(() => {
    return logLength.value === 0 ? '没有日志或异常' : `${logLength.value} 条日志${logLengthError.value > 0 ? ` | 包含 ${logLengthError.value} 个异常`: ''}`;
})

const handleClick = () => {
    router.push({
        name: 'log'
    })
}

</script>