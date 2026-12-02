import request from '@/plugins/axios'

/**
 * @description [ sys ] 登陆注销相关
 */
export const sysAccountService = {
    /**
     * 登录
     */
    login(data) {
        return request({
            url: '/user/login',
            method: 'post',
            data,
        })
    },
    /**
     * 注册
     */
    register(data) {
        return request({
            url: '/user/register',
            method: 'post',
            data,
        })
    },
    /**
     * 注销
     */
    logout() {
        return request({
            url: '/user/logout',
            method: 'post',
        })
    },
    /**
     * 获取管理员信息
     */
    getInfo() {
        return request({
            url: '/user/userInfo',
            method: 'get'
        })
    }
}

/**
 * @description [ sys ] 用户管理
 */
export const sysUserService = {
    getList(params) {
        return request({ url: '/user/list', method: 'get', params })
    },
    getDetail(id) {
        return request({ url: `/user/${id}`, method: 'get' })
    },
    update(id, data) {
        return request({ url: `/user/${id}`, method: 'put', data })
    },
    remove(id) {
        return request({ url: `/user/${id}`, method: 'delete' })
    },
    assignRoles(id, roleIds) {
        return request({ url: `/user/${id}/roles`, method: 'put', data: { roleIds } })
    },
}

/**
 * @description [ sys ] 角色
 */
export const sysRoleService = {
    getTree() {
        return request({ url: '/role/tree', method: 'get' })
    },
    getPermissions(id) {
        return request({ url: `/role/${id}/permissions`, method: 'get' })
    },
}

/**
 * @description [ sys ] 菜单和路由相关
 */
export const sysMenuService = {

    async getMainRouter() {
        return request({
            url: `http://localhost:${location.port}/mainMenu/main_router_menu.json`
        });
    }
}