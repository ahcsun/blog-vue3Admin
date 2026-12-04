import request from '@/plugins/axios'

/**
 * @description [ sys ] 登陆注销相关
 */
export const sysAccountService = {
    login(data) { return request({ url: '/user/login', method: 'post', data }) },
    register(data) { return request({ url: '/user/register', method: 'post', data }) },
    logout() { return request({ url: '/user/logout', method: 'post' }) },
    getInfo() { return request({ url: '/user/userInfo', method: 'get' }) },
    updatePassword(data) { return request({ url: '/user/password', method: 'put', data }) }
}

/**
 * @description [ sys ] 用户管理
 */
export const sysUserService = {
    getList(params) { return request({ url: '/user/list', method: 'get', params }) },
    getDetail(id) { return request({ url: `/user/${id}`, method: 'get' }) },
    update(id, data) { return request({ url: `/user/${id}`, method: 'put', data }) },
    create(data) { return request({ url: '/user/create', method: 'post', data }) },
    remove(id) { return request({ url: `/user/${id}`, method: 'delete' }) },
    assignRoles(id, roleIds) { return request({ url: `/user/${id}/roles`, method: 'put', data: { roleIds } }) }
}

/**
 * @description [ sys ] 角色管理
 */
export const sysRoleService = {
    getTree() { return request({ url: '/role/tree', method: 'get' }) },
    create(data) { return request({ url: '/role', method: 'post', data }) },
    update(id, data) { return request({ url: `/role/${id}`, method: 'put', data }) },
    remove(id) { return request({ url: `/role/${id}`, method: 'delete' }) },
    getPermissions(id) { return request({ url: `/role/${id}/permissions`, method: 'get' }) },
    savePermissions(id, permissionIds) { return request({ url: `/role/${id}/permissions`, method: 'put', data: { permissionIds } }) }
}

/**
 * @description [ sys ] 权限管理
 */
export const sysPermissionService = {
    getTree() { return request({ url: '/permission/tree', method: 'get' }) },
    create(data) { return request({ url: '/permission', method: 'post', data }) },
    update(id, data) { return request({ url: `/permission/${id}`, method: 'put', data }) },
    remove(id) { return request({ url: `/permission/${id}`, method: 'delete' }) }
}

/**
 * @description [ sys ] 菜单和路由相关
 */
export const sysMenuService = {
    async getMainRouter() {
        return request({ url: `http://localhost:${location.port}/mainMenu/main_router_menu.json` });
    }
}