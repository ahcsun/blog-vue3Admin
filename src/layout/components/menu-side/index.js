import { h } from "vue";


import { useRouter, useRoute } from 'vue-router'
const route = useRoute()

import { menuState } from "@/store/modules/menu.js"

import { handleMenuSelect } from "../mixin/menu.js"

export default {
    name: 'hc-layout-header-aside-menu-side',
    render() {
        return <div class="d2-layout-header-aside-menu-side">
            <el-menu
                collapse={menuState.asideCollapse}
                collapseTransition={menuState.asideTransition}
                uniqueOpened={true}
                defaultActive={route.fullPath}
                ref="menu"
                onSelect={handleMenuSelect}>
                {/* {menuState.aside.map(menu => createMenu(h,menu))} */}
            </el-menu>
            {
                this.aside.length === 0 && !menuState.asideCollapse
                    ? <div class="d2-layout-header-aside-menu-empty" flex="dir:top main:center cross:center">
                        <d2-icon name="inbox"></d2-icon>
                        <span>没有侧栏菜单</span>
                    </div>
                    : null
            }
        </div>
    }
}