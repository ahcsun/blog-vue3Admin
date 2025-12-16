<template>
  <div class="hc-container-full">
    <div v-if="$slots.header" class="hc-container-full__header" ref="header">
      <slot name="header" />
    </div>
    <div class="hc-container-full__body" ref="body">
      <slot />
    </div>
    <div v-if="$slots.footer" class="hc-container-full__footer" ref="footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.hc-container-full {
  position: absolute;
  top: 0px;
  right: 20px;
  bottom: 0px;
  left: 0px;
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-orient: vertical;
  -webkit-box-direction: normal;
  -ms-flex-direction: column;
  flex-direction: column;
  overflow: hidden;
  .hc-container-full__body {
    -webkit-box-flex: 1;
    -ms-flex-positive: 1;
    flex-grow: 1;
    height: 100%;
    padding: 20px 20px;
    overflow: auto;
    position: relative;
    background: #fff;
  }
}
</style>