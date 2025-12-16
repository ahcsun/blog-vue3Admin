// composables/useScroll.js
import { ref, watch } from 'vue'
import { throttle } from 'lodash'

export function useScroll(props, emit) {
  const body = ref(null)
  const handleScroll = ref(null)

  // 生成滚动事件的 handler
  const handleMaker = (wait) => {
    return throttle(e => {
      emit('scroll', {
        x: e.target.scrollLeft,
        y: e.target.scrollTop
      })
    }, wait)
  }

  // 增加滚动事件监听
  const addScrollListener = () => {
    if (typeof handleScroll.value !== 'function') {
      handleScroll.value = handleMaker(props.scrollDelay)
    }
    if (body.value) {
      body.value.addEventListener('scroll', handleScroll.value)
    }
  }

  // 移除滚动事件监听
  const removeScrollListener = () => {
    if (body.value && handleScroll.value) {
      body.value.removeEventListener('scroll', handleScroll.value)
    }
  }

  // 外部调用的方法 返回顶部
  const scrollToTop = () => {
    const smoothscroll = () => {
      if (!body.value) return
      const currentScroll = body.value.scrollTop
      if (currentScroll > 0) {
        window.requestAnimationFrame(smoothscroll)
        body.value.scrollTo(0, currentScroll - (currentScroll / 5))
      }
    }
    smoothscroll()
  }

  // 监听 scrollDelay 变化
  watch(() => props.scrollDelay, (val) => {
    removeScrollListener()
    handleScroll.value = handleMaker(val)
    addScrollListener()
  })

  return {
    body,
    addScrollListener,
    removeScrollListener,
    scrollToTop
  }
}