<template>
  <div class="hc-contentmenu-list" @click="rowClick">
    <div
      v-for="item in menulist"
      :key="item.value"
      :data-value="item.value"
      class="hc-contentmenu-item"
    >
      <hc-icon v-if="item.icon" :name="item.icon" />
      <div class="hc-contentmenu-item-title">
        {{ item.title }}
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  menulist: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["rowClick"])

const rowClick = (event) => {
  let target = event.target;
  while (!target.dataset.value) {
    target = target.parentNode;
  }
  emit("rowClick", target.dataset.value);
};
</script>

<style lang="scss">
.hc-contentmenu-list {
  .hc-contentmenu-item {
    padding: 8px 20px 8px 15px;
    margin: 0;
    font-size: 14px;
    color: #606266;
    cursor: pointer;
    @extend %flex-def;
    @extend %flex-cross-center;
    @extend %flex-main-center;
    &:hover {
      background: #ecf5ff;
      color: #66b1ff;
    }
    .hc-contentmenu-item-title {
      margin-left: 10px;
      @extend %flex-box-1;
    }
  }
}
</style>
