import { defineAsyncComponent } from 'vue'
// import ''

const components = import.meta.glob('./*/*.vue')

// 批量注册组件
export default function componentsInit(app) {
	for (let [key, value] of Object.entries(components)) {
		// 获取组件文件名
		let name = key.split('/')[1]
		// 注册懒加载
		app.component(name, defineAsyncComponent(value))
	}
}
