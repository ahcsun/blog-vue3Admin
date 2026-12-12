<template>
  <hc-container>
    <!-- 角色权限分配 头部 -->
    <div class="management-header hc-mb hc-pb-10 flex-def main-justify cross-center">
      <span class="header-title">角色权限分配</span>
      <el-button v-if="hasPermission('access:role-manage')" type="primary" @click="showRoleDialog('add')">添加角色</el-button>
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
            <span class="role-info hc-ml-5">({{ selectedRole.userCount || 0 }} 用户)</span>
          </div>
        </div>
        <!-- 权限内容 -->
        <div class="permission-content hc-p-20">
          <ul v-if="selectedRole && !selectedRole.isCategory && selectedRole.code !== SUPER_ADMIN_CODE" class="permission-sections">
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
                :key="`project-tree-${selectedRole.id || 'none'}`"
                ref="projectTreeRef"
                :data="filteredProjectTree"
                :default-expanded-keys="defaultExpandedKeys"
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
          <!-- 超级管理员只读 -->
          <div v-else-if="selectedRole && selectedRole.code === SUPER_ADMIN_CODE" class="empty-state flex-def dir-top cross-center main-center">
            <div class="empty-text">
              <h3 class="hc-mb-5">超级管理员</h3>
              <p>系统内置角色，权限不可修改</p>
            </div>
          </div>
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
        <div class="panel-footer hc-p-15 flex-def main-justify" v-if="selectedRole && !selectedRole.isCategory && selectedRole.code !== SUPER_ADMIN_CODE">
          <div></div>
          <div class="flex-def cross-center">
            <el-button @click="resetPermissions" class="hc-mr-10">重置</el-button>
            <el-button v-if="hasPermission('access:assign')" type="primary" @click="savePermissions">保存权限</el-button>
          </div>
        </div>
      </section>
    </div>
    <!-- 角色编辑对话框 -->
    <RoleDialog v-model:visible="roleDialogVisible" :mode="roleDialogMode" :role-form="roleForm" :parent-role-options="parentRoleOptions" @save-role="saveRole" @close="resetRoleForm" />
  </hc-container>
</template>

<script setup>
import { SUPER_ADMIN_CODE } from "@/constants/role.js";
import { debounce } from "lodash";
import { ref, reactive, computed, onMounted, nextTick } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { FolderOpened, Key, Expand, Fold, UserFilled, Document, Search } from '@element-plus/icons-vue'

// 组件导入
import RoleTree from './components/RoleTree.vue';
import PermissionSection from './components/PermissionSection.vue';
import RoleDialog from './popup/RoleDialog.vue';
import { sysRoleService, sysPermissionService } from '@/API/system.js';
import { hasPermission } from '@/store/modules/permission.js';

// 角色数据 - 从后端加载
const roles = ref([]);

// 权限数据 - 语义化最优版本（从后端加载，按 module 分组）
const permissions = ref({
  user: [],
  project: [],
  access: [],
  system: []
});

// 响应式数据
const projectTreeRef = ref(null); //项目管理权限实例
//let roleRequestSeq = 0; // 防止快速切换角色时旧请求回填到新角色
const defaultExpandedKeys = ref([]); //默认展开的项目管理权限节点
const selectedPermissions = ref([]); //选中的权限 用户、访问控制、系统
const selectedRole = ref({}); //选中的角色
const projectTreeFilterText = ref(''); // 搜索文本

const getProjectTreeCheckedKeys = () => projectTreeRef.value?.getCheckedKeys?.() || [];

// 角色对话框相关
const roleDialogVisible = ref(false);
const roleDialogMode = ref('add');
const roleForm = reactive({
  id: null,
  name: '',
  description: '',
  parentId: null
});

// 加载角色树 - 从后端
const loadRoles = async () => {
  try {
    const res = await sysRoleService.getTree();
    const tree = res.data || [];
    const flat = [];
    const walk = (nodes) => {
      nodes.forEach(n => {
        flat.push({
          id: n.id,
          name: n.name,
          code: n.code,
          description: n.description,
          parentId: n.p_id,
          isCategory: n.isCategory,
          isDefault: n.isDefault,
          userCount: n.userCount || 0,
          expanded: n.isCategory ? true : false,
        });
        if (n.children?.length) walk(n.children);
      });
    };
    walk(tree);
    roles.value = flat;
  } catch (e) {
    console.error('加载角色失败:', e);
  }
};

// 加载权限树 - 从后端
// 关键：project 树每个节点 id 统一成字符串
//   叶子节点 id = code（如 'category:read'）
//   分类节点 id = 'p_' + 原id（如 'p_1'）
// 这样 el-tree 的 node-key="id" 就是 code，setCheckedKeys/getCheckedKeys 全对得上
const loadPermissions = async () => {
  try {
    const res = await sysPermissionService.getTree();
    const tree = res.data || [];
    const userTree = tree.find(t => t.module === 'user');
    const blogTree = tree.find(t => t.module === 'blog');
    const accessTree = tree.find(t => t.module === 'access');
    const systemTree = tree.find(t => t.module === 'system');

    // 叶子权限拍平
    const toFlat = (nodes) => {
      const result = [];
      const walk = (ns) => {
        ns.forEach(n => {
          if (!n.children?.length && n.code) {
            result.push({ id: n.code, name: n.name });
          }
          if (n.children?.length) walk(n.children);
        });
      };
      walk(nodes || []);
      return result;
    };

    // project 树 id 规范化
    const normalizeProjectTree = (node) => {
      const id = node.code || `p_${node.id}`;
      return {
        ...node,
        id,
        children: node.children?.length ? node.children.map(normalizeProjectTree) : undefined,
      };
    };

    permissions.value = {
      user: toFlat(userTree?.children),
      project: blogTree ? [normalizeProjectTree(blogTree)] : [],
      access: toFlat(accessTree?.children),
      system: toFlat(systemTree?.children)
    };

    // 默认展开项目权限的根节点
    defaultExpandedKeys.value = permissions.value.project.map(n => n.id);
  } catch (e) {
    console.error('加载权限失败:', e);
  }
};

// 收集 project 树里所有叶子节点的 code
const collectProjectCodes = (nodes) => {
  const codes = [];
  const walk = (ns) => {
    ns.forEach(n => {
      if (n.children?.length) walk(n.children);
      else if (n.id) codes.push(n.id);
    });
  };
  walk(nodes || []);
  return codes;
};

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
  const checkedKeys = getProjectTreeCheckedKeys();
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

const handleRoleItemClick = async (role) => {
  if (role.isCategory) {
    toggleExpand(role);
    return;
  }

  // const requestSeq = ++roleRequestSeq;
  selectedRole.value = role;
  // selectedPermissions.value = [];

  try {
    const res = await sysRoleService.getPermissions(role.id);
    // 快速切换角色时，丢弃旧请求结果，避免写回新的树实例
    // if (requestSeq !== roleRequestSeq || selectedRole.value.id !== role.id) return;

    const codes = res.data || [];
    const projectSet = new Set(collectProjectCodes(permissions.value.project));
    // 用户/访问/系统权限
    selectedPermissions.value = codes.filter(c => !projectSet.has(c));
    // 项目权限回填 el-tree
    await nextTick();
    // if (requestSeq !== roleRequestSeq) return;
    try {
      projectTreeRef.value?.setCheckedKeys?.(codes.filter(c => projectSet.has(c)));
    } catch (error) {
      // el-tree 在角色切换瞬间可能已卸载，忽略这次回填，下一次选择会重新加载
    }
  } catch (e) {
    // if (requestSeq !== roleRequestSeq) return;
    console.error('获取角色权限失败:', e);
    selectedPermissions.value = [];
    await nextTick();
    projectTreeRef.value?.setCheckedKeys([]);
  }
};

// 权限操作方法
const resetPermissions = async () => {
  if (!selectedRole.value.id) {
    ElMessage.warning('请先选择一个角色');
    return;
  }
  await handleRoleItemClick(selectedRole.value);
  ElMessage.info('已重置权限设置');
};

const savePermissions = async () => {
  if (!selectedRole.value.id) {
    ElMessage.warning('请先选择一个角色');
    return;
  }

  if (selectedRole.value.isCategory) {
    ElMessage.warning('分类角色不能分配权限');
    return;
  }

  if (!projectTreeRef.value?.getCheckedKeys) return;

  //将项目权限code与其他权限code合并
  const allCodes = [...selectedPermissions.value, ...getAllSelectedProjectPermissionIds()];

  try {
    await sysRoleService.savePermissions(selectedRole.value.id, allCodes);
    // 以服务端返回的最终权限为准回填，避免“保存成功但界面/实际不一致”
    // const codes = res.data || [];
    // const projectSet = new Set(collectProjectCodes(permissions.value.project));
    // selectedPermissions.value = codes.filter(c => !projectSet.has(c));
    // await nextTick();
    // try {
    //   projectTreeRef.value?.setCheckedKeys?.(codes.filter(c => projectSet.has(c)));
    // } catch (error) {
    //   // 忽略组件切换瞬间的引用失效
    // }
    ElMessage.success('权限保存成功');
  } catch (e) {
    console.error('保存权限失败:', e);
  }
};

const toggleAllProjectPermissions = () => {
  if (!projectTreeRef.value?.setCheckedKeys) return;

  if (allProjectSelected.value) {
    projectTreeRef.value.setCheckedKeys([]);
  } else {
    projectTreeRef.value.setCheckedKeys(allProjectPermissionIds.value);
  }
};

const isPermissionGranted = (permissionId) => {
  return getAllSelectedProjectPermissionIds().includes(permissionId);
};

// 获取所有 选中 权限ID（叶子节点，都是 code）
const getAllSelectedProjectPermissionIds = () => {
  // el-tree 可能还没挂载（切换角色/分类节点），必须安全返回空数组
  // 获取当前选中的项目权限ID
  const checkedKeys = getProjectTreeCheckedKeys();
  // 过滤所有项目权限非叶子节点选中ID
  return checkedKeys.filter(key => allProjectPermissionIds.value.includes(key));
};

// 项目管理权限树搜索和展开/收缩方法
const filterProjectTree = debounce(() => {
  // 搜索时自动展开所有节点
  if (projectTreeFilterText.value) {
    expandProjectTree();
  }
});

const expandProjectTree = () => {
  if (!projectTreeRef.value?.store) return;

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
   if (!projectTreeRef.value?.store) return;

  const treeStore = projectTreeRef.value.store;
  for (const node of Object.values(treeStore.nodesMap)) {
    // 折叠所有节点
    node.expanded = false;
  }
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

const saveRole = async () => {
  try {
    if (roleDialogMode.value === 'add') {
      await sysRoleService.create({
        name: roleForm.name,
        description: roleForm.description,
        p_id: roleForm.parentId,
      });
      ElMessage.success('角色添加成功');
    } else {
      await sysRoleService.update(roleForm.id, {
        name: roleForm.name,
        description: roleForm.description,
        p_id: roleForm.parentId,
      });
      ElMessage.success('角色更新成功');
    }
    await loadRoles();
    roleDialogVisible.value = false;
  } catch (e) {
    console.error('保存角色失败:', e);
  }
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
  ).then(async () => {
    try {
      await sysRoleService.remove(role.id);
      ElMessage.success('角色删除成功');
      if (selectedRole.value.id === role.id) {
        selectedRole.value = {};
        selectedPermissions.value = [];
        await nextTick();
        projectTreeRef.value?.setCheckedKeys([]);
      }
      await loadRoles();
    } catch (e) {
      console.error('删除角色失败:', e);
    }
  }).catch((error) => {
    if (error !== "cancel") console.error("删除角色失败:", error);
  });
};

// 初始化
onMounted(async () => {
  await loadRoles();
  await loadPermissions();
  const firstNonCategoryRole = flattenedRoleTree.value.find(role => !role.isCategory);
  if (firstNonCategoryRole) {
    // 角色
    selectedRole.value = firstNonCategoryRole;
    // 权限：用户、系统、控制
    await handleRoleItemClick(firstNonCategoryRole);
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