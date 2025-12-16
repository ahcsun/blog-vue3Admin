<template>
  <hc-container>
    <!-- 角色权限分配 头部 -->
    <div class="management-header hc-mb hc-pb-10 flex-def main-justify cross-center">
      <span class="header-title">角色权限分配</span>
      <el-button type="primary" @click="showRoleDialog('add')">添加角色</el-button>
    </div>
    <!-- 角色权限分配 主体 -->
    <div class="flex-def">
      <!-- 角色列表 -->
      <section class="role-panel flex-def dir-top hc-mr-20">
        <div class="panel-header hc-p-15 flex-def main-justify cross-center">
          <div class="panel-title flex-def cross-center">
            <el-icon class="hc-mr-5">
              <FolderOpened />
            </el-icon>
            <span>角色层级</span>
          </div>
          <div class="panel-actions flex-def cross-center">
            <el-tooltip content="展开全部" placement="top">
              <el-button size="small" text @click="expandAll">
                <el-icon>
                  <Expand />
                </el-icon>
              </el-button>
            </el-tooltip>
            <el-tooltip content="折叠全部" placement="top">
              <el-button size="small" text @click="collapseAll">
                <el-icon>
                  <Fold />
                </el-icon>
              </el-button>
            </el-tooltip>
          </div>
        </div>
        <!-- 角色树组件 -->
        <RoleTree :flattened-role-tree="flattenedRoleTree" :selected-role="selectedRole"
          @role-selected="handleRoleItemClick" @toggle-expand="toggleExpand" @edit-role="showRoleDialog('edit', $event)"
          @delete-role="deleteRole" />
      </section>
      <!-- 权限配置 -->
      <section class="permission-panel flex-def dir-top flex-box-1">
        <div class="panel-header hc-p-15 flex-def main-justify cross-center">
          <div class="panel-title flex-def cross-center">
            <el-icon class="hc-mr-5">
              <Key />
            </el-icon>
            <span>权限分配</span>
          </div>
          <div class="selected-role flex-def cross-center" v-if="selectedRole && !selectedRole.isCategory">
            <el-tag>{{ selectedRole.name }}</el-tag>
            <span class="role-info hc-ml-5">({{ selectedRole.userCount }} 用户)</span>
          </div>
        </div>
        <!-- 权限内容 -->
        <div class="permission-content hc-p-20">
          <ul v-if="selectedRole && !selectedRole.isCategory" class="permission-sections">
            <!-- 用户管理权限 -->
            <PermissionSection title="用户管理权限" :permissions="permissions.user"
              :selected-permissions="selectedPermissions" icon="User"
              @update:selected-permissions="selectedPermissions = $event" />
            <!-- 项目管理权限 -->
            <li class="hc-mb-20">
              <div class="section-header hc-mb-10 hc-pb-5 clearfix">
                  <el-icon class="section-icon hc-mr-10">
                      <Document />
                  </el-icon>
                  <span class="section-title">项目管理权限</span>
                  <div class="hc-fr" >
                    <!-- 展开/收缩按钮 -->
                    <el-button size="small" text @click="expandProjectTree"> <el-icon><Expand /></el-icon></el-button>
                    <el-button size="small" text @click="collapseProjectTree"><el-icon><Fold /></el-icon></el-button>
                    <!-- 全选按钮 -->
                    <el-button type="primary" text @click="toggleAllProjectPermissions">{{ allProjectSelected ? '取消' : '全选' }}</el-button>
                  </div>
              </div>
              <!-- 搜索框 -->
              <el-input
                class="hc-mb-5"
                style="width: 240px;"
                v-model="projectTreeFilterText"
                placeholder="搜索权限..."
                clearable
                size="small"
                @input="filterProjectTree"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-tree
                ref="projectTreeRef"
                :data="filteredProjectTree"
                :default-expanded-keys="defaultExpandedKeys"
                :default-checked-keys= "defaultCheckedKeys"
                :props="{label: 'name', children: 'children'}"
                node-key="id"
                show-checkbox
              >
                <template #default="{ data }">
                  <div class="tree-node">
                    <span class="hc-mr-5">{{ data.name }}</span>
                    <el-tag v-if="data.id && !data.children && isPermissionGranted(data.id)" size="small" type="success">已授权</el-tag>
                  </div>
                </template>
              </el-tree>
            </li>
            <!-- 访问控制权限 -->
            <PermissionSection title="访问控制权限" :permissions="permissions.access"
              :selected-permissions="selectedPermissions" icon="Lock"
              @update:selected-permissions="selectedPermissions = $event" />
            <!-- 系统管理权限 -->
            <PermissionSection title="系统管理权限" :permissions="permissions.system"
              :selected-permissions="selectedPermissions" icon="Setting"
              @update:selected-permissions="selectedPermissions = $event" />
          </ul>
          <!-- 未选择角色提示 -->
          <div v-else class="empty-state flex-def dir-top cross-center main-center">
            <div class="empty-icon hc-mb-10">
              <el-icon>
                <UserFilled />
              </el-icon>
            </div>
            <div class="empty-text">
              <h3 class="hc-mb-5">请选择角色</h3>
              <p>选择一个角色以分配权限</p>
            </div>
          </div>
        </div>
        <div class="panel-footer hc-p-15 flex-def main-justify" v-if="selectedRole && !selectedRole.isCategory">
          <div></div>
          <div class="flex-def cross-center">
            <el-button @click="resetPermissions" class="hc-mr-10">重置</el-button>
            <el-button type="primary" @click="savePermissions">保存权限</el-button>
          </div>
        </div>
      </section>
    </div>
    <!-- 角色编辑对话框 -->
    <RoleDialog v-model:visible="roleDialogVisible" :mode="roleDialogMode" :role-form="roleForm" :parent-role-options="parentRoleOptions" @save-role="saveRole" @close="resetRoleForm" />
  </hc-container>
</template>

<script setup>
import { debounce } from "lodash";
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, FolderOpened, Key, Expand, Fold, UserFilled, Document, Search } from '@element-plus/icons-vue'

// 组件导入
import RoleTree from './components/RoleTree.vue';
import PermissionSection from './components/PermissionSection.vue';
import RoleDialog from './popup/RoleDialog.vue';

// 角色数据 - 最优版本
const roles = ref([
  // ==================== 顶层分类 ====================
  { id: 1, name: '系统管理', description: '系统基础设施管理角色', parentId: null, isCategory: true, expanded: true },
  { id: 2, name: '项目管理', description: '项目运营管理角色', parentId: null, isCategory: true, expanded: true },
  { id: 3, name: '用户管理', description: '用户账户管理角色', parentId: null, isCategory: true, expanded: true },

  // ==================== 系统管理分类 ====================
  { id: 4, name: '超级管理员', description: '系统最高权限角色', parentId: 1, userCount: 1, expanded: false },
  { id: 5, name: '安全管理员', description: '系统安全与权限管理', parentId: 1, userCount: 1, expanded: false },
  { id: 6, name: '运维管理', description: '系统运维相关角色', parentId: 1, isCategory: true, expanded: true },
  { id: 7, name: '运维管理员', description: '系统日常运维', parentId: 6, userCount: 1, expanded: false },
  { id: 8, name: '数据库管理员', description: '数据库维护和备份', parentId: 6, userCount: 1, expanded: false },
  { id: 9, name: '系统监控员', description: '系统性能监控', parentId: 6, userCount: 1, expanded: false },

  // ==================== 项目管理分类 ====================
  { id: 10, name: '博客管理系统', description: '博客功能管理角色', parentId: 2, isCategory: true, expanded: true },
  { id: 11, name: '内容管理', description: '内容管理相关角色', parentId: 10, isCategory: true, expanded: true }, // 新增内容管理分类
  { id: 12, name: '内容主管', description: '内容管理负责人', parentId: 11, userCount: 1, expanded: false },
  { id: 13, name: '内容编辑', description: '内容创作和编辑', parentId: 11, userCount: 4, expanded: false },
  { id: 14, name: '内容审核', description: '内容审核与发布', parentId: 11, userCount: 4, expanded: false },

  // ==================== 用户管理分类 ====================
  { id: 15, name: '用户管理员', description: '用户账户管理', parentId: 3, userCount: 1, expanded: false },
  { id: 16, name: '用户审核员', description: '新用户审核', parentId: 3, userCount: 2, expanded: false },
  { id: 17, name: 'VIP用户', description: 'VIP特权用户', parentId: 3, userCount: 30, expanded: false },
  { id: 18, name: '普通用户', description: '基础权限用户', parentId: 3, userCount: 1208, expanded: false }
]);

// 权限数据 - 语义化最优版本
const permissions = ref({
  user: [
    { id: 'user:read', name: '查看用户' },
    { id: 'user:create', name: '创建用户' },
    { id: 'user:update', name: '编辑用户' },
    { id: 'user:delete', name: '删除用户' },
    { id: 'user:reset-password', name: '重置密码' },
    { id: 'user:approve', name: '审核用户' }
  ],
  project: [
    {
      id: 'blog',
      name: '博客管理系统',
      children: [
        {
          id: 'category',
          name: '分类管理',
          children: [
            { id: 'category:read', name: '查看分类' },
            { id: 'category:create', name: '创建分类' },
            { id: 'category:update', name: '编辑分类' },
            { id: 'category:delete', name: '删除分类' }
          ]
        },
        {
          id: 'content',
          name: '内容管理',
          children: [
            { id: 'content:read', name: '查看内容' },
            { id: 'content:create', name: '创建内容' },
            { id: 'content:update', name: '编辑内容' },
            { id: 'content:publish', name: '发布内容' },
            { id: 'content:delete', name: '删除内容' },
            { id: 'content:review', name: '审核内容' }
          ]
        }
      ]
    },
    // {
    //   id: 'cms',
    //   name: 'CMS管理',
    //   children: [
    //     {
    //       id: 'page',
    //       name: '页面管理',
    //       children: [
    //         { id: 'page:read', name: '查看页面' },
    //         { id: 'page:create', name: '创建页面' },
    //         { id: 'page:update', name: '编辑页面' },
    //         { id: 'page:publish', name: '发布页面' },
    //         { id: 'page:delete', name: '删除页面' }
    //       ]
    //     },
    //   ]
    // }
  ],
  access: [
    { id: 'access:assign', name: '权限分配' },
    { id: 'access:role-manage', name: '角色管理' },
    { id: 'access:permission-config', name: '权限配置' }
  ],
  system: [
    { id: 'system:settings', name: '系统设置' },
    { id: 'system:backup', name: '数据备份' },
    { id: 'system:logs', name: '查看日志' },
    { id: 'system:monitor', name: '系统监控' }
  ],
});

// 角色权限映射 - 最终最优版本
const rolePermissions = {
  // ========== 系统管理角色权限 ==========
  4: [
    'user:read', 'user:create', 'user:update', 'user:delete', 'user:reset-password', 'user:approve',
    'category:read', 'category:create', 'category:update', 'category:delete',
    'content:read', 'content:create', 'content:update', 'content:publish', 'content:delete', 'content:review',
    'access:assign', 'access:role-manage', 'access:permission-config',
    'system:settings', 'system:backup', 'system:logs', 'system:monitor'
  ], // 超级管理员

  5: ['access:assign', 'access:role-manage', 'access:permission-config', 'system:logs', 'system:monitor'], // 安全管理员

  // 运维管理角色权限
  7: ['system:backup', 'system:logs', 'system:monitor'], // 运维管理员
  8: ['system:backup', 'system:logs'],                   // 数据库管理员
  9: ['system:logs', 'system:monitor'],                  // 系统监控员

  // ========== 内容管理角色权限 ==========
  12: ['content:read', 'content:create', 'content:update', 'content:publish', 'content:delete', 'content:review'], // 内容主管
  13: ['content:read', 'content:create', 'content:update'], // 内容编辑
  14: ['content:read', 'content:publish', 'content:review'], // 内容审核

  // ========== 用户管理角色权限 ==========
  15: ['user:read', 'user:create', 'user:update', 'user:delete', 'user:reset-password', 'user:approve'], // 用户管理员
  16: ['user:read', 'user:approve'], // 用户审核员
  17: ['content:read'], // VIP用户（后续可添加专属特权）
  18: ['content:read']  // 普通用户
};

// 响应式数据
const projectTreeRef = ref(null); //项目管理权限实例
const defaultExpandedKeys = ref(['blog']); //默认展开的项目管理权限节点
const defaultCheckedKeys = ref([]); //默认选中的项目管理权限节点
const selectedPermissions = ref([]); //选中的权限 用户、访问控制、系统
const selectedRole = ref({}); //选中的角色
const projectTreeFilterText = ref(''); // 搜索文本

// 角色对话框相关
const roleDialogVisible = ref(false);
const roleDialogMode = ref('add');
const roleForm = reactive({
  id: null,
  name: '',
  description: '',
  parentId: null
});

// 计算属性 - 确保树结构正确构建
const roleTree = computed(() => {
  const buildTree = (roles, parentId = null, level = 0) => {
    const tree = [];
    roles.forEach(role => {
      if (role.parentId === parentId) {
        const node = {
          ...role,
          level,
          children: buildTree(roles, role.id, level + 1)
        };
        tree.push(node);
      }
    });
    return tree;
  };
  return buildTree(roles.value);
});

// 确保扁平化树正确计算
const flattenedRoleTree = computed(() => {
  const flatten = (nodes, result = []) => {
    nodes.forEach(node => {
      result.push(node);
      // 只有展开的节点才显示子节点
      if (node.children && node.children.length > 0 && node.expanded) {
        flatten(node.children, result);
      }
    });
    return result;
  };
  return flatten(roleTree.value);
});

const parentRoleOptions = computed(() => {
  return roles.value.filter(role => role.isCategory);
});

// 新增：过滤后的项目权限树
const filteredProjectTree = computed(() => {
  const filterText = projectTreeFilterText.value;
  if (!filterText) return permissions.value.project;
  const lowerCaseFilterText = filterText.toLowerCase();
  const filterTree = (nodes) => {
    const result = [];
    for (const node of nodes) {
      const isMatch = node.name.toLowerCase().includes(lowerCaseFilterText);
      if (isMatch) {
        // 当前节点匹配，直接包含整个子树
        result.push(node);
      } else if (node.children?.length) {
        // 当前节点不匹配，但可能有匹配的子节点
        const filteredChildren = filterTree(node.children);
        if (filteredChildren.length) {
          // 有匹配的子节点，创建新节点并添加过滤后的子节点
          result.push({
            ...node,
            id: String(node.id),
            children: filteredChildren
          });
        }
      }
    }
    return result;
  };
  return filterTree(permissions.value.project);
});

// 获取所有权限ID（叶子节点）
const allProjectPermissionIds = computed(() => {
  const result = [];
  const stack = [...permissions.value.project];
  
  while (stack.length > 0) {
    const node = stack.pop();
    
    if (node.children && node.children.length > 0) {
      // 将子节点压入栈中
      for (let i = node.children.length - 1; i >= 0; i--) {
        stack.push(node.children[i]);
      }
    } else if (node.id) {
      result.push(node.id);
    }
  }
  
  return result;
});

// 项目权限全选状态计算
const allProjectSelected = computed(() => {
  if (!projectTreeRef.value) return false;
  
  const checkedKeys = projectTreeRef.value.getCheckedKeys();
  
  return allProjectPermissionIds.value.length > 0 && allProjectPermissionIds.value.every(id => checkedKeys.includes(id));
});

// 角色树操作方法 - 确保状态正确更新
const toggleExpand = (role) => {
  const index = roles.value.findIndex(r => r.id === role.id);
  if (index !== -1) {
    // 直接修改响应式数据
    roles.value[index].expanded = !roles.value[index].expanded;
    // 强制更新数组触发响应式
    roles.value = [...roles.value];
  }
};

const expandAll = () => {
  roles.value = roles.value.map(role => ({
    ...role,
    expanded: true
  }));
};

const collapseAll = () => {
  roles.value = roles.value.map(role => ({
    ...role,
    expanded: false
  }));
};

const handleRoleItemClick = (role) => {
  if (role.isCategory) {
    toggleExpand(role);
    return;
  }

  selectedRole.value = role;
  selectedPermissions.value = [...(rolePermissions[selectedRole.value.id].filter(perm => !allProjectPermissionIds.value.includes(perm)) || [])];
  // 初始化树形选择
  initProjectTreeSelection();
};

// 权限操作方法
const resetPermissions = () => {
  if (!selectedRole.value.id) {
    ElMessage.warning('请先选择一个角色');
    return;
  }
  selectedPermissions.value = [...(rolePermissions[selectedRole.value.id].filter(perm => !allProjectPermissionIds.value.includes(perm)) || [])];
  initProjectTreeSelection();
  ElMessage.info('已重置权限设置');
};

const savePermissions = () => {
  if (!selectedRole.value.id) {
    ElMessage.warning('请先选择一个角色');
    return;
  }

  if (selectedRole.value.isCategory) {
    ElMessage.warning('分类角色不能分配权限');
    return;
  }

  if (!projectTreeRef.value) return;

  //将项目权限id与其他权限id合并,赋值给当前选择角色的对应角色权限集合
  rolePermissions[selectedRole.value.id] = [...selectedPermissions.value, ...getAllSelectedProjectPermissionIds()];
  console.log("rolePermissions[selectedRole.value.id]", rolePermissions[selectedRole.value.id] );
  ElMessage.success('权限保存成功');
};

const toggleAllProjectPermissions = () => {
  if (!projectTreeRef.value) return;

  if (allProjectSelected.value) {
    projectTreeRef.value.setCheckedKeys([]);
  } else {
    projectTreeRef.value.setCheckedKeys(allProjectPermissionIds.value);
  }
};

const initProjectTreeSelection = () => {
  if (!projectTreeRef.value || !selectedRole.value.id) return;
  // 设置选中状态
  projectTreeRef.value.setCheckedKeys(rolePermissions[selectedRole.value.id]);
};

const isPermissionGranted = (permissionId) => {
  return getAllSelectedProjectPermissionIds().includes(permissionId);
};

// 获取所有 选中 权限ID（叶子节点）
const getAllSelectedProjectPermissionIds = () => {
  // 获取当前选中的项目权限ID
  const checkedKeys = projectTreeRef.value.getCheckedKeys();
  // 过滤所有项目权限非叶子节点选中ID
  return checkedKeys.filter(key => allProjectPermissionIds.value.includes(key));
}

// 项目管理权限树搜索和展开/收缩方法
const filterProjectTree = debounce(() => {
  // 搜索时自动展开所有节点
  if (projectTreeFilterText.value) {
    expandProjectTree();
  }
});

const expandProjectTree = () => {
  if (!projectTreeRef.value) return;
  
  // 获取所有节点key
  const allKeys = [];
  const getAllKeys = (nodes) => {
    nodes.forEach(node => {
      allKeys.push(node.id);
      if (node.children && node.children.length > 0) {
        getAllKeys(node.children);
      }
    });
  };
  
  getAllKeys(permissions.value.project);
  defaultExpandedKeys.value = allKeys;
};

const collapseProjectTree = () => {
   if (!projectTreeRef.value) return;

  const treeStore = projectTreeRef.value.store;
  for (const node of Object.values(treeStore.nodesMap)) {
    // 折叠所有节点
    node.expanded = false;
  }
  // defaultExpandedKeys.value = [];
};

// 角色操作方法
const showRoleDialog = (mode, role = null) => {
  roleDialogMode.value = mode;

  if (mode === 'edit' && role) {
    if (role.isCategory) {
      ElMessage.warning('分类角色不能编辑');
      return;
    }

    Object.assign(roleForm, {
      id: role.id,
      name: role.name,
      description: role.description,
      parentId: role.parentId
    });
  } else {
    resetRoleForm();
  }

  roleDialogVisible.value = true;
};
const resetRoleForm = () => {
  Object.assign(roleForm, {
    id: null,
    name: '',
    description: '',
    parentId: null
  });
};
const saveRole = () => {
  if (roleDialogMode.value === 'add') {
    const newRole = {
      id: Math.max(...roles.value.map(r => r.id)) + 1,
      name: roleForm.name,
      description: roleForm.description,
      parentId: roleForm.parentId,
      userCount: 0,
      expanded: false,
      isCategory: false
    };

    roles.value.push(newRole);
    rolePermissions[newRole.id] = [];
    ElMessage.success('角色添加成功');
  } else {
    const index = roles.value.findIndex(r => r.id === roleForm.id);
    if (index !== -1) {
      roles.value[index].name = roleForm.name;
      roles.value[index].description = roleForm.description;
      roles.value[index].parentId = roleForm.parentId;

      if (selectedRole.value.id === roleForm.id) {
        selectedRole.value.name = roleForm.name;
        selectedRole.value.description = roleForm.description;
      }

      ElMessage.success('角色更新成功');
    }
  }

  roleDialogVisible.value = false;
};
const deleteRole = (role) => {
  if (role.isCategory) {
    ElMessage.warning('分类角色不能删除');
    return;
  }

  ElMessageBox.confirm(
    `确定要删除角色 "${role.name}" 吗？此操作不可恢复。`,
    '删除角色',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    const index = roles.value.findIndex(r => r.id === role.id);
    if (index !== -1) {
      roles.value.splice(index, 1);

      if (selectedRole.value.id === role.id) {
        const firstNonCategoryRole = flattenedRoleTree.value.find(r => !r.isCategory);
        if (firstNonCategoryRole) {
          selectedRole.value = firstNonCategoryRole;
          selectedPermissions.value = [...(rolePermissions[selectedRole.value.id].filter(perm => !allProjectPermissionIds.value.includes(perm)) || [])];
        } else {
          selectedRole.value = {};
          selectedPermissions.value = [];
        }
      }

      ElMessage.success('角色删除成功');
    }
  }).catch(() => {
    // 用户取消删除
  });
};

// 初始化
onMounted(() => {
  const firstNonCategoryRole = flattenedRoleTree.value.find(role => !role.isCategory);
  if (firstNonCategoryRole) {
    // 角色
    selectedRole.value = firstNonCategoryRole;
    // 权限：用户、系统、控制
    selectedPermissions.value = [...(rolePermissions[selectedRole.value.id].filter(perm => !allProjectPermissionIds.value.includes(perm)) || [])];
    //权限： 项目
    defaultCheckedKeys.value = rolePermissions[selectedRole.value.id];
  }
});
</script>

<style lang="scss" scoped>
.management-header {
  border-bottom: 1px solid #ebeef5;

  .header-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
  }
}

.role-panel {
  min-width: 320px;
  max-height: calc(100vh - 210px);
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;

  .panel-header {
    background-color: #f5f7fa;
    border-bottom: 1px solid #e4e7ed;

    .panel-title {
      font-weight: 600;
      color: #303133;
    }
  }
}

.permission-panel {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;

  .panel-header {
    background-color: #f5f7fa;
    border-bottom: 1px solid #e4e7ed;

    .panel-title {
      font-weight: 600;
      color: #303133;
    }

    .selected-role {

      .role-info {
        font-size: 14px;
        color: #909399;
      }
    }
  }

  .permission-content {
    flex: 1;
    overflow-y: auto;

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

    .empty-state {
      height: 100%;
      color: #909399;

      .empty-icon {
        font-size: 64px;
        color: #c0c4cc;
      }

      .empty-text {
        text-align: center;

        h3 {
          font-size: 18px;
          font-weight: 500;
        }

        p {
          font-size: 14px;
        }
      }
    }
  }

  .panel-footer {
    background-color: #f8f9fa;
    border-top: 1px solid #e8e8e8;
  }
}
</style>