const meta = { auth: true };

export default {
    path: '/example',
    name: 'example',
    meta,
    redirect: { name: 'example-index' },
    component: () => import("@/layout/index.js"),
    children: [
      { path: 'index', name: 'example-index', component: ()=> import('@/views/modules/static/example/index.vue'), meta: { ...meta, title: '示例首页' }},
    ]
}