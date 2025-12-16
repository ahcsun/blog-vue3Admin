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
            url: '/admin/login',
            method: 'post',
            data,
        })
    },
    /**
     * 获取管理员信息
     */
    getInfo() {
        return request({
            url: '/admin/userInfo',
            method: 'get'
        })
    }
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