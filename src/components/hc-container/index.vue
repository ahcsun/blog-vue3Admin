<template>
  <div ref="container" class="container-component">
    <component :is="component" ref="componentRef" v-bind="$attrs" @scroll="e => $emit('scroll', e)">
      <template v-if="$slots.header" #header>
         <slot name="header" />
      </template>
      <slot />
      <template v-if="$slots.footer" #footer>
        <slot name="footer" />
      </template>
    </component>
  </div>
</template>

<script>
import { defineComponent, computed, ref } from 'vue'
import hcContainerFull from './components/hc-container-full.vue'
// import hcContainerFullBs from './components/hc-container-full-bs.vue'
// import hcContainerGhost from './components/hc-container-ghost.vue'
// import hcContainerGhostBs from './components/hc-container-ghost-bs.vue'
import hcContainerCard from './components/hc-container-card.vue'
// import hcContainerCardBs from './components/hc-container-card-bs.vue'

export default defineComponent({
  name: 'hc-container',
  props: {
    // 容器样式
    type: {
      type: String,
      required: false,
      default: 'full'
    },
    // 滚动优化
    betterScroll: {
      type: Boolean,
      required: false,
      default: false
    }
  },
  emits: ['scroll'],
  setup(props, { emit }) {
    const container = ref(null)
    const componentRef = ref(null)

    // 始终返回渲染组件
    const component = computed(() => {
      if (props.type === 'card' && !props.betterScroll) return hcContainerCard
      // if (props.type === 'card' && props.betterScroll) return hcContainerCardBs
      // if (props.type === 'ghost' && !props.betterScroll) return hcContainerGhost
      // if (props.type === 'ghost' && props.betterScroll) return hcContainerGhostBs
      if (props.type === 'full' && !props.betterScroll) return hcContainerFull
      // if (props.type === 'full' && props.betterScroll) return hcContainerFullBs
      return 'div'
    })
    // 返回顶部
    const scrollToTop = () => {
      if (componentRef.value?.scrollToTop) {
        componentRef.value.scrollToTop()
        // 如果开启了 better scroll 还需要手动触发一遍 scroll 事件
        const bs = componentRef.value.BS
        if (bs && componentRef.value.scroll) {
          componentRef.value.scroll()
        }
      }
    }
    // 用法同原生方法 scrollBy
    const scrollBy = (x = 0, y = 0, time = 300) => {
      if (props.betterScroll) {
        const bs = componentRef.value?.BS
        if (bs) {
          bs.scrollBy(-x, -y, time)
          // 手动触发一遍 scroll 事件
          if (componentRef.value?.scroll) {
            componentRef.value.scroll()
          }
        }
      } else {
        const body = componentRef.value?.$refs?.body
        if (body) {
          body.scrollBy(x, y)
        }
      }
    }
    // 用法同原生方法 scrollTo
    const scrollTo = (x = 0, y = 0, time = 300) => {
      if (props.betterScroll) {
        const bs = componentRef.value?.BS
        if (bs) {
          bs.scrollTo(-x, -y, time)
          // 手动触发一遍 scroll 事件
          if (componentRef.value?.scroll) {
            componentRef.value.scroll()
          }
        }
      } else {
        const body = componentRef.value?.$refs?.body
        if (body) {
          body.scrollTo(x, y)
        }
      }
    }
    // 用法同原生方法 scrollTop
    const scrollTop = (top = 0, time = 300) => {
      if (props.betterScroll) {
        const bs = componentRef.value?.BS
        if (bs) {
          bs.scrollTo(bs.x, -top, time)
          // 手动触发一遍 scroll 事件
          if (componentRef.value?.scroll) {
            componentRef.value.scroll()
          }
        }
      } else {
        const body = componentRef.value?.$refs?.body
        if (body) {
          body.scrollTop = top
        }
      }
    }
    return {
      container,
      componentRef,
      component,
      scrollToTop,
      scrollBy,
      scrollTo,
      scrollTop
    }
  }
})
</script>