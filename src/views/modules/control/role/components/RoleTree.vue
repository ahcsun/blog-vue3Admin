<template>
  <div class="role-tree">
    <div v-for="role in flattenedRoleTree" :key="role.id" class="role-node" :class="{
      'active': selectedRole.id === role.id && !role.isCategory,
      'category-node': role.isCategory
    }" :style="{ 'padding-left': (role.level * 20 + 10) + 'px' }">
      <div class="flex-def main-justify cross-center">
        <!-- 显示区域 -->
        <div class="flex-def cross-center">
          <!-- 折叠图标 -->
          <div class="node-icon hc-mr-5" @click.stop="handleToggleExpand(role)" v-if="role.children && role.children.length">
            <el-icon class="expand-icon">
              <ArrowDown v-if="role.expanded" />
              <ArrowRight v-else />
            </el-icon>
          </div>
          <!-- 占位元素，当没有折叠图标时保持对齐 -->
          <div class="node-placeholder hc-mr-5" v-else></div>
          <!-- 角色内容  -->
          <div @click.stop="handleRoleSelect(role)" :class="{ 'isCategory': !role.isCategory }">
            <div class="role-name hc-mb-5">{{ role.name }}</div>
            <p class="user-count hc-mb-5" v-if="!role.isCategory">
              <span>{{ role.userCount }} 用户</span>
            </p>
            <p class="role-desc">
              <span>{{ role.description }}</span>
            </p>
          </div>
        </div>
        <!-- 操作按钮 -->
        <div class="flex-def cross-center" v-if="selectedRole.id === role.id && !role.isCategory && role.code !== SUPER_ADMIN_CODE">
          <el-tooltip content="编辑角色" placement="top">
            <el-button size="small" text @click.stop="handleEditRole(role)">
              <el-icon>
                <Edit />
              </el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="删除角色" placement="top" v-if="role.id !== 4">
            <el-button class="hc-ml-0" size="small" text @click.stop="handleDeleteRole(role)">
              <el-icon>
                <Delete />
              </el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { SUPER_ADMIN_CODE } from "@/constants/role.js";
import {
  ArrowDown,
  ArrowRight,
  Edit,
  Delete
} from '@element-plus/icons-vue'

// 定义props
defineProps({
  flattenedRoleTree: {
    type: Array,
    required: true
  },
  selectedRole: {
    type: Object,
    default: () => ({})
  }
})

// 定义emits
const emit = defineEmits([
  'role-selected',
  'toggle-expand',
  'edit-role',
  'delete-role'
])

// 处理方法
const handleRoleSelect = (role) => {
  // 只有非分类节点才能被选择
  if (!role.isCategory) {
    emit('role-selected', role)
  }
}

const handleToggleExpand = (role) => {
  emit('toggle-expand', role)
}

const handleEditRole = (role) => {
  // 只有非分类节点才能被编辑
  if (!role.isCategory) {
    emit('edit-role', role)
  }
}

const handleDeleteRole = (role) => {
  // 只有非分类节点才能被删除，且不能删除ID为4的角色
  if (!role.isCategory && role.id !== 4) {
    emit('delete-role', role)
  }
}
</script>

<style lang="scss" scoped>
.role-tree {
  flex: 1;
  overflow-y: auto;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  
  .role-node {

    &:last-child {
      border-bottom: none;
    }

    &:hover {
      background: #f5f7fa;
    }

    &.active {
      background: #ecf5ff;
      border-left: 3px solid #409eff;
    }

    &.category-node {
      background-color: #f8f9fa;
      font-weight: 600;
    }

    border-bottom: 1px solid #f0f0f0;
    padding: 8px 10px 8px 0;

    .node-icon {
      .expand-icon {
        color: #909399;
        cursor: pointer;
        font-size: 12px;

        &:hover {
          color: #409eff;
        }
      }
    }

    .node-placeholder {
      width: 12px; // 与折叠图标宽度一致
    }

    .isCategory {
      cursor: pointer;

      &:hover {
        .role-name {
          color: #409eff;
        }
      }
    }

    .role-name {
      font-weight: 500;
      color: #303133;
      font-size: 14px;
    }

    .user-count {
      font-size: 12px;
      line-height: 18px;

      span {
        color: #409eff;
        background-color: #f0f9ff;
        padding: 2px 6px;
        border-radius: 10px;
      }
    }

    .role-desc {
      font-size: 12px;
      color: #909399;
      line-height: 14px;
    }

  }
}
</style>