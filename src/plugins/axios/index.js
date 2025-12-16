import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { isPlainObject } from 'lodash'
import qs from 'qs'
import { Base64 } from 'js-base64'
import util from '@/libs/util.js'
import { pushToken } from '@/store/modules/permission'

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
    config.metadata = { startTime: new Date() };
    config.headers['Accept-Language'] = util.cookies.getCookie('language') || 'zh-CN';
    // 工厂函数创建取消请求Token
    config.cancelToken = new axios.CancelToken( cancel => { pushToken(cancel);});
    //获取并设置token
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
    if (axios.isCancel(error)) {
      console.log('请求被取消:', error.message, error.config.url);
    }
    return Promise.reject(error)
})

/**
 * 响应拦截
 */
service.interceptors.response.use(response => {
    const res = response.data;
    if (res.code !== 200) {
        errorLog(res.errorInfo.message || res.errorInfo || res.errorMsg || 'Error')
        return Promise.reject(res.errorInfo.message || res.errorInfo || res.errorMsg || 'Error');
    } else {
        return res;
    }
}, error => {
    const { response } = error;
    if ([401, 403].includes(response.status)) {
        ElMessageBox.confirm(`您的用户${{ '401': '信息已过期请重新登录', '403': '权限不足' }[response.status]}`, '确认退出', {
            showCancelButton: false,
            closeOnClickModal: false,
            showClose: false,
            type: 'error'
        }).then(() => {
            if(response.status === 401) userStore.logout();
        })
        return Promise.reject(response.statusText);
    } else {
        const errMsg = response?.data ? response.data.msg ? Array.isArray(response.data.msg) ? response.data.msg.join('\n') : response.data.msg : response.data : response?.statusText;
        errorLog(errMsg);
        return Promise.reject(JSON.stringify(errMsg));
    }
})

export default service;