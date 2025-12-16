import {
    defineConfig
} from 'vite'
import vue from '@vitejs/plugin-vue'
const {
    resolve
} = require('path')

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [vue()],
    resolve: {
        alias: {
            '@/': `${resolve(__dirname, 'src')}/`,
        }
    },
    css: {
        preprocessorOptions: {
            scss: {
                additionalData: `@import '@/assets/style/public.scss';`
            }
        }
    },
    server: {
        port: 7752,
        proxy: {
          "/api/v1": {
            target: 'http://localhost:5000',
            changeOrigin: true,
            // rewrite: path => path.replace(/^\/api/,"")
          }
        }
    }
})