export default [
    {
        path: 'blog-article-addOrEdit/:id?',
        component: () => import('@/views/modules/blog/article/addOrUpdate.vue'),
        name: 'blog-article-addOrEdit',
        meta: {
            title: '创建文章',
            parent: "blog-article-index",
        },
        props: true,
    }
]
