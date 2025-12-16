<template>
  <div class="hc-panel-search-item flex-def" :class="hoverMode ? 'can-hover' : ''">
    <div class="hc-panel-search-item__icon">
      <div class="hc-panel-search-item__icon-box main-center cross-center flex-def">
        <hc-icon v-if="item.icon" :name="item.icon" />
        <hc-icon-svg v-else-if="item.iconSvg" :name="item.iconSvg" />
        <hc-icon v-else name="file-o" />
      </div>
    </div>
    <div class="hc-panel-search-item__info flex-def flex-box-1 dir-top">
      <div class="hc-panel-search-item__info-title flex-def flex-box-1 cross-center">
        <span>{{ item.meta.title }}</span>
      </div>
      <div class="hc-panel-search-item__info-fullTitle flex-box-0">
        <span>{{ item.fullTitle }}</span>
      </div>
      <div class="hc-panel-search-item__info-path flex-box-0">
        <span>{{ item.path }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  item: {
    type: Object,
    default: () => ({})
  },
  hoverMode: {
    type: Boolean,
    default: false
  }
})
</script>

<style lang="scss" scoped>
.hc-panel-search-item {
  height: 64px;
  margin: 0px -20px;

  &.can-hover {
    @extend %unable-select;
    margin: 0px;

    &:hover {
      background-color: #F5F7FA;

      .hc-panel-search-item__icon {
        .hc-panel-search-item__icon-box {
          i {
            font-size: 24px;
            color: $color-primary;
          }
        }
      }

      .hc-panel-search-item__info {
        .hc-panel-search-item__info-title {
          color: $color-text-main;
        }

        .hc-panel-search-item__info-fullTitle {
          color: $color-text-normal;
        }

        .hc-panel-search-item__info-path {
          color: $color-text-normal;
        }
      }
    }
  }

  .hc-panel-search-item__icon {
    width: 64px;

    .hc-panel-search-item__icon-box {
      height: 64px;
      width: 64px;
      border-right: 1px solid $color-border-3;

      i {
        font-size: 20px;
        color: $color-text-sub;
      }

      svg {
        height: 20px;
        width: 20px;
      }
    }
  }

  .hc-panel-search-item__info {
    margin-left: 10px;

    .hc-panel-search-item__info-title {
      font-size: 16px;
      line-height: 16px;
      font-weight: bold;
      color: $color-text-normal;
    }

    .hc-panel-search-item__info-fullTitle {
      font-size: 10px;
      line-height: 14px;
      color: $color-text-placehoder;
    }

    .hc-panel-search-item__info-path {
      margin-bottom: 4px;
      font-size: 10px;
      line-height: 14px;
      color: $color-text-placehoder;
    }
  }
}
</style>