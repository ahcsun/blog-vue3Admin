import { createI18n } from 'vue-i18n'
import enLocale from 'element-plus/lib/locale/lang/en'
import zhCN from './zh-CN'
import enUS from './en-US'
import util from '../libs/util'

export const messages = {
    'zh-CN': {
        '_lang': '简体中文',
        ...zhCN,
    },
    'en-US': {
        '_lang': 'English',
        ...enUS,
    }
}

export default new createI18n({
    locale: util.cookies.getCookie('language') || 'zh-CN',
    fallbackLocale: enLocale.name,
    messages
})