import router from '@/router/index.js'
import util from '@/libs/util.js'
import { pageState } from "@/store/modules/page.js"
import { ElMessage } from 'element-plus'

export function handleMenuSelect(index) {
    if (`/${index}` === pageState.current) return;
    if (/^hc-menu-empty-\d+$/.test(index) || index === undefined) {
        ElMessage.warning('临时菜单')
    } else if (/^https:\/\/|http:\/\//.test(index)) {
        util.open(index)
    } else {
        router.push({ name: index })
    }
}