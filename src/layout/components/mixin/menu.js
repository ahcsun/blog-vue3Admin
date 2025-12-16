import router from '@/router/index.js'
import util from '@/libs/util.js'
import { pageState } from "@/store/modules/page.js"
import { ElMessage } from 'element-plus'

export function handleMenuSelect(path) {
    if (path === pageState.current) return;
    if (/^hc-menu-empty-\d+$/.test(path) || path === undefined) {
        ElMessage.warning('临时菜单')
    } else if (/^https:\/\/|http:\/\//.test(path)) {
        util.open(path)
    } else {
        router.push({ path })
    }
}