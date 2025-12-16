import axios from 'axios'
import util from '@/libs/util.js'
import { ElMessage, ElMessageBox } from 'element-plus'

import { isPlainObject } from 'lodash'
import qs from 'qs'
import { Base64 } from 'js-base64'
import { userStore } from '@/store/modules/user'

function encodeToken(token) {
    const base64 = Base64.encode(token + ':')
    return 'Basic ' + base64
}

// 记录和显示错误
function errorLog(info) {
    // 显示提示
    ElMessage({
        message: info,
        type: 'error',
        duration: 5 * 1000
    })
}

// 创建一个 axios 实例
const service = axios.create({
    baseURL: import.meta.env.MODE === "development" ? import.meta.env.VITE_BASE_API : '/api/v1/',
    timeout: 1000 * 180,
    withCredentials: false
})

/**
 * 请求拦截
 */
service.interceptors.request.use(config => {
    config.headers['Accept-Language'] = util.cookies.getCookie('language') || 'zh-CN';
    const token = util.cookies.getCookie('token') || '';
    if (token) {
        config.headers['Authorization'] = encodeToken(token);
    }

    // 默认参数
    var defaults = {}
    // 防止缓存，GET请求默认带_t参数
    if (config.method === 'get') {
        config.params = {
            ...config.params,
            ... { '_t': new Date().getTime() }
        }
    }
    if (isPlainObject(config.params)) {
        config.params = {
            ...defaults,
            ...config.params
        }
    }
    if (isPlainObject(config.data)) {
        config.data = {
            ...defaults,
            ...config.data
        }
        if (/^application\/x-www-form-urlencoded/.test(config.headers['content-type'])) {
            config.data = qs.stringify(config.data)
        }
    }
    return config
}, error => {
    return Promise.reject(error)
})

/**
 * 响应拦截
 */
service.interceptors.response.use(response => {
    const res = response.data;
    if (res.code !== 200) {
        errorLog(res.msg || 'Error')
        return Promise.reject(res.message || 'Error');
    } else {
        return res;
    }
}, error => {
    const { response } = error;
    if (!response) return Promise.reject(error);
    if ([401, 403].includes(response.status)) {
        ElMessageBox.confirm(`您的用户${{ '401': '信息已过期请重新登录', '403': '权限不足' }[response.status]}`, '确认退出', {
            showCancelButton: false,
            closeOnClickModal: false,
            showClose: false,
            type: 'error'
        }).then(() => {
            if(response.status === 401) userStore.logout();
        })
    } else {
        errorLog(response.data ? response.data.msg ? Array.isArray(response.data.msg) ? response.data.msg.join('') : response.data.msg : response.data : response.statusText);
    }
})

export default service