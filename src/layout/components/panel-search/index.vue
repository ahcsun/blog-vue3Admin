<template>
  <div class="panel-search flex-def dir-top">
    <div class="panel-search__input-group flex-def flex-box-0 dir-top main-center cross-center" @click.self="handlePanelClick">
      <hc-icon-svg class="panel-search__logo" name="d2-admin-text" />
      <el-autocomplete
      style="width: 500px;"
      size="large"
      ref="input"
      v-model="searchText"
      :placeholder="$t('layout.search.placeholder')"
      :fetch-suggestions="querySearch"
      :trigger-on-focus="false"
      :clearable="true"
      @keydown.esc="handleEsc"
      @select="handleSelect"
    >
      <template #suffix>
        <el-icon><Search /></el-icon>
      </template>
      <template #default="{ item }">
        <hc-panel-search-item :item="item" />
      </template>
    </el-autocomplete>
      <div class="panel-search__tip">
        {{ $t("layout.search.tip", { open: hotkey.open, close: hotkey.close, }) }}
      </div>
    </div>
    <div v-if="resultsList.length > 0" class="panel-search__results-group flex-box-1">
      <el-card>
        <div class="panel-search__results-group-inner">
          <hc-panel-search-item v-for="(item, index) in resultsList" :key="index" :item="item" :hover-mode="true" @click="handleResultsGroupItemClick(item.path)" />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from "vue";
import { useRoute } from "vue-router";
import { searchState } from '@/store/modules/search.js'
import Fuse from "fuse.js";
import { Search } from '@element-plus/icons-vue'
import { handleMenuSelect } from "../mixin/menu.js";

// 组件引用
import hcPanelSearchItem from "./components/panel-search-item/index.vue";

// Vue 相关
const route = useRoute();

// 响应式数据
const searchText = ref("");
const results = ref([]);
const input = ref(null);

// 定义事件
const emit = defineEmits(["close"]);

// 计算属性
const hotkey = computed(() => searchState.hotkey);
const pool = computed(() => searchState.pool);

const resultsList = computed(() => {
  return results.value.length === 0 && searchText.value === "" ? pool.value : results.value;
});

// 方法
const querySearch = (queryString, callback) => {
  const searchPool = queryString ? pool.value : [];
  const searchResults = query(searchPool, queryString);
  results.value = searchResults;
  callback(searchResults);
};

const query = (pool, queryString) => {
  return new Fuse(pool, {
    shouldSort: true,
    tokenize: true,
    threshold: 0.6,
    location: 0,
    distance: 100,
    maxPatternLength: 32,
    minMatchCharLength: 1,
    keys: ["fullTitle", "path"],
  })
    .search(queryString)
    .map((e) => ({
      value: e.fullTitle,
      ...e,
    }));
};

const focus = () => {
  searchText.value = "";
  if (input.value) {
    input.value.focus();
  }
  // 还原
  searchText.value = "";
  results.value = [];
};

const handleResultsGroupItemClick = (path) => {
  if (path === route.path) {
    handleEsc();
    return;
  }
  handleMenuSelect(path);
};

const handleSelect = ({ path }) => {
  if (path === route.path) {
    handleEsc();
    return;
  }
  nextTick(() => {
    handleMenuSelect(path);
  });
};

const closeSuggestion = () => {
  if (input.value?.activated) {
    input.value.suggestions = [];
    input.value.activated = false;
  }
};

const handlePanelClick = () => {
  handleEsc();
};

const handleEsc = () => {
  closeSuggestion();
  nextTick(() => {
    emit("close");
  });
};

// 暴露方法给父组件
defineExpose({
  focus,
});

</script>

<style lang="scss" scoped>
.panel-search {
  margin: 20px;
  width: 100%;

  .panel-search__input-group {
    height: 240px;

    .panel-search__logo {
      width: 80px;
      height: 80px;
      margin-bottom: 20px;
    }

    .panel-search__tip {
      @extend %unable-select;
      margin-top: 20px;
      margin-bottom: 40px;
      font-size: 12px;
      color: $color-text-sub;
    }
  }

  .panel-search__results-group {
    overflow: auto;
    margin-bottom: -20px;

    .panel-search__results-group-inner {
      margin: -20px;
    }
  }
}
</style>
