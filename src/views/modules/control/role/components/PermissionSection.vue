<template>
    <li class="hc-mb-20">
        <div class="section-header hc-mb-10 hc-pb-5 clearfix">
            <el-icon class="section-icon hc-mr-10">
                <component :is="iconComponent" />
            </el-icon>
            <span class="section-title">{{ title }}</span>
            <el-button class="hc-fr" type="primary" text @click="toggleAll">{{ allSelected ? '取消' : '全选' }}</el-button>
        </div>
        <el-checkbox-group :model-value="selectedPermissions" @update:model-value="$emit('update:selected-permissions', $event)" class="permission-items flex-def">
            <div v-for="perm in permissions" :key="perm.id" class="permission-item hc-mr-10 hc-mb-10"
                :class="{ 'active': props.selectedPermissions.includes(perm.id) }">
                <el-checkbox :label="perm.id">{{ perm.name }}</el-checkbox>
            </div>
        </el-checkbox-group>
    </li>
</template>

<script setup>
import { computed } from "vue";
import { User, Document, Lock, Setting } from "@element-plus/icons-vue";

const props = defineProps({
    title: {
        type: String,
        required: true,
    },
    permissions: {
        type: Array,
        required: true,
    },
    selectedPermissions: {
        type: Array,
        default: () => [],
    },
    icon: {
        type: String,
        required: true,
    },
});

const emit = defineEmits(["update:selected-permissions"]);

const iconComponent = computed(() => {
    const iconMap = { User, Document, Lock, Setting };
    return iconMap[props.icon] || User;
});

const allSelected = computed(() => {
  return props.permissions.every(permission => 
    props.selectedPermissions.includes(permission.id)
  )
})

const toggleAll = () => {
  if (allSelected.value) {
    // 全不选：从已选权限中移除当前模块的所有权限
    const newSelected = props.selectedPermissions.filter(permissionId => 
      !props.permissions.some(p => p.id === permissionId)
    )
    emit('update:selected-permissions', newSelected)
  } else {
    // 全选：添加当前模块的所有权限到已选权限
    const newSelected = [...props.selectedPermissions]
    props.permissions.forEach(permission => {
      if (!newSelected.includes(permission.id)) {
        newSelected.push(permission.id)
      }
    })
    emit('update:selected-permissions', newSelected)
  }
}

</script>

<style lang="scss" scoped>
.section-header {
    line-height: 32px;
    border-bottom: 1px solid #e8e8e8;

    .section-icon {
        vertical-align: -2px;
        border-radius: 6px;
        color: #409eff;
    }

    .section-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
    }
}

.permission-items {
    flex-wrap: wrap;

    .permission-item {
        padding: 8px 12px;
        border: 1px solid #e8e8e8;
        border-radius: 4px;
        cursor: pointer;

        &:hover {
            border-color: #409eff;
        }

        &.active {
            background-color: #ecf5ff;
            border-color: #409eff;
        }

        .permission-name {
            color: #303133;
        }
    }
}
</style>
