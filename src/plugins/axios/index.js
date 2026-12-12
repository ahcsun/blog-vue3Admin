import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { isPlainObject } from 'lodash'
import qs from 'qs'
import util from '@/libs/util.js'
import { ADMIN_CSRF_COOKIE } from '@/libs/auth.js'
import { ADMIN_CLIENT_HEADER, ADMIN_CLIENT_VALUE } from '@/constants/auth.js'
import { pushToken } from '@/store/modules/permission'

import { userStore } from '@/store/modules/user'

// 记录和显示错误
function errorLog(info = '') {
    // 显示提示：后端 msg 可能是数组或对象，统一转字符串
    const message = Array.isArray(info) ? info.join('；') : String(info || '请求失败，请稍后重试');
    ElMessage({
        message,
        type: 'error',
        duration: 5 * 1000
    })
}

// 创建一个 axios 实例
const service = axios.create({
    // 开发和生产都使用同源 /api/v1，由 Vite proxy / Nginx 反代
    baseURL: import.meta.env.VITE_BASE_API || '/api/v1/',
    timeout: 1000 * 30,
    withCredentials: true
})

/**
 * 请求拦截
 */
service.interceptors.request.use(config => {
    config.metadata = { startTime: new Date() };
    // 管理端标识：后端只判断这个头是否等于 1；不是登录凭证
    config.headers[ADMIN_CLIENT_HEADER] = ADMIN_CLIENT_VALUE;
    config.headers['Accept-Language'] = util.cookies.getCookie('language') || 'zh-CN';
    // Cookie 认证的 CSRF 双提交；没有 CSRF Cookie 的请求不带此头
    const csrf = util.cookies.getCookie(ADMIN_CSRF_COOKIE);
    const method = (config.method || 'get').toUpperCase();
    if (csrf && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
        config.headers['X-CSRF-Token'] = csrf;
    }
    // 工厂函数创建取消请求Token
    config.cancelToken = new axios.CancelToken( cancel => { pushToken(cancel);});
    // 默认参数
    var defaults = {}
    // 防止缓存，GET请求默认带_t参数
    if (config.method === 'get' && config.noCache) {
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

    // 后端统一信封 { code, msg, data }，业务错误优先用 msg
    if (res && typeof res === 'object' && 'code' in res && Number(res.code) !== 200) {
        const msg = Array.isArray(res.msg) ? res.msg.join('；') : (res.msg || res.errorMsg || res.errorInfo?.message || '请求失败');
        errorLog(msg);
        return Promise.reject(msg);
    }

    return res;
}, error => {
    const response = error.response;

    // 网络错误 / 请求取消时没有 response，不能直接读取 response.status
    if (!response) {
        errorLog(error.message || '网络异常，请稍后重试');
        return Promise.reject(error);
    }

    const data = response.data;
    const msg = Array.isArray(data?.msg) ? data.msg.join('；') : (data?.msg || data?.errorMsg || data?.error || data?.errorInfo?.message || response.statusText || error.message || '请求失败');

    if ([401, 403].includes(response.status)) {
        ElMessageBox.confirm(msg, '确认退出', {
            showCancelButton: false,
            closeOnClickModal: false,
            showClose: false,
            type: 'error'
        }).then(() => {
            if (response.status === 401) userStore.logout({ skipRequest: true });
        }).catch((error) => {
            if (error !== 'cancel') console.error('确认退出框异常:', error);
        });
        return Promise.reject(msg);
    }

    errorLog(msg);
    return Promise.reject(msg);
})

export default service;