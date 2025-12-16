const meta = { auth: true };

export default {
    path: '/laboratory',
    name: 'laboratory',
    meta,
    redirect: { name: 'laboratory-index' },
    component: () => import("@/layout/index.js"),
    children: [
      { path: 'index', name: 'laboratory-index', component: ()=> import('@/views/modules/static/laboratory/index.vue'), meta: { ...meta, title: '试验台首页' }},
    ]
}