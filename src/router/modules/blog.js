export default [
    {
        path: '/blog-article-addOrEdit/:id?',
        component: () => import('@/views/modules/blog/article/md-editor-v3.vue'),
        name: 'blog-article-addOrEdit',
        meta: {
            title: '创建文章',
            parent: "/blog/article",
        },
        props: true
    },
    {
        path: '/blog-album-addOrEdit/:id?',
        component: () => import('@/views/modules/blog/album/addOrUpdate.vue'),
        name: 'blog-album-addOrEdit',
        meta: {
            title: '创建相册',
            parent: "/blog/album",
        },
        props: true
    }
]
