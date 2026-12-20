import request from '@/plugins/axios'

/**
 * @description [ sys ] 登陆注销相关
 */
export const sysAccountService = {
    getCaptcha() { return request({ url: '/user/captcha', method: 'get' }) },
    login(data) {
        return request({
            url: '/user/login',
            method: 'post',
            data,
        })
    },
    register(data) {
        return request({
            url: '/user/register',
            method: 'post',
            data,
        })
    },
    logout() { return request({ url: '/user/logout', method: 'post' }) },
    getInfo() { return request({ url: '/user/userInfo', method: 'get' }) },
    updatePassword(data) { return request({ url: '/user/password', method: 'put', data }) },
    forgotPassword(email) { return request({ url: '/user/forgot-password', method: 'post', data: { email } }) }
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
    // 权限 code 与后端强绑定，权限目录只读
    getTree() { return request({ url: '/permission/tree', method: 'get' }) }
}

/**
 * @description [ sys ] 系统设置 / 日志 / 监控
 */
export const sysSystemService = {
    getSettings() { return request({ url: '/system/settings', method: 'get' }) },
    saveSettings(data) { return request({ url: '/system/settings', method: 'put', data }) },
    getLogs(params) { return request({ url: '/system/logs', method: 'get', params }) },
    clearLogs() { return request({ url: '/system/logs', method: 'delete' }) },
    getMonitor() { return request({ url: '/system/monitor', method: 'get' }) }
}

/**
 * @description [ sys ] 菜单和路由相关
 */
export const sysMenuService = {
    async getMainRouter() {
        // return request({ url: `${location.origin}/mainMenu/main_router_menu.json` });
        return request({ url: '/menu', method: 'get' })
    }
}