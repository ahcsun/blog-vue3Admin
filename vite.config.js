import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
const { resolve } = require("path");

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@/": `${resolve(__dirname, "src")}/`,
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@import '@/assets/style/public.scss';`,
      },
    },
  },
  server: {
    port: 7752,
    proxy: {
      "/api/v1": {
        target: "http://localhost:5000",
        changeOrigin: true,
        // rewrite: path => path.replace(/^\/api/,"")
      },
      '/upload': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});


// 生产部署：nginx 配置

// admin dist + Node 同域
// server {
//     listen 443 ssl;
//     server_name www.你的域名.com;

//     ssl_certificate     /etc/nginx/ssl/xxx.pem;
//     ssl_certificate_key /etc/nginx/ssl/xxx.key;

//     # admin dist 静态资源
//     location / {
//         root /var/www/admin-dist;
//         try_files $uri $uri/ /index.html;
//     }

//     # API 反代到 Node
//     location /api {
//         proxy_pass http://127.0.0.1:5000;
//         proxy_set_header Host $host;
//         proxy_set_header X-Real-IP $remote_addr;
//     }

//     # 上传图片反代到 Node
//     location /upload {
//         proxy_pass http://127.0.0.1:5000;
//         proxy_set_header Host $host;
//         proxy_set_header X-Real-IP $remote_addr;
//         expires 30d;
//         add_header Cache-Control "public, immutable";
//     }
// }

// Nuxt 独立域名
// Nuxt 服务端口比如 3000，Nuxt 的 nginx 也要加 /upload 反代到 Node
// server {
//     listen 443 ssl;
//     server_name blog.你的域名.com;

//     location / {
//         proxy_pass http://127.0.0.1:3000;
//         proxy_set_header Host $host;
//     }

//     # 关键：Nuxt 页面里 <img src="/upload/xxx"> 反代到 Node
//     location /upload {
//         proxy_pass http://127.0.0.1:5000;
//         proxy_set_header Host $host;
//         expires 30d;
//         add_header Cache-Control "public, immutable";
//     }
// }
