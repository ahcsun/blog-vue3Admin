import {
    createRouter,
    createWebHashHistory
} from "vue-router";

import { constantRoutes, moduleRoutes} from './router.js'

const router = createRouter({
    history: createWebHashHistory(),
    routes: constantRoutes.concat(moduleRoutes)
});

export default router;