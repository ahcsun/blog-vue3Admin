import request from '@/plugins/axios/index.js'

/**
 * 分类
 */
export const categorySer = {
    // 获取分类列表
    _getData(params) {
        return request({
            url: '/category/getData',
            method: 'get',
            params,
        })
    },
    // 创建分类
    _create(data) {
        return request({
            url: '/category/create',
            method: 'post',
            data
        })
    },
    // 更新分类
    _update(data) {
        return request({
            url: '/category/update',
            method: 'put',
            data
        })
    }
}

/**
 * 文章
 */
export const articleSer = {
   //获取文章列表
   _getData(params) {
    return request({
        url: '/article/getData',
        method: 'get',
        params,
    })
},
}