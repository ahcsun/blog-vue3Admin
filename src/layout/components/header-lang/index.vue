<template>
  <el-dropdown size="small" @command="(command) => ($i18n.locale = command)">
    <el-button class="hc-ml-0 hc-mr btn-text can-hover">
      <hc-icon name="language" style="font-size: 16px" />
    </el-button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item v-for="(language, index) in $languages" :key="index" :command="language.value">
          {{ language.label }}
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script>
import { mapState, mapActions } from "vuex";
import { useI18n } from "vue-i18n";
// const { locale } = useI18n(); //vue3
export default {
  computed: {
    ...mapState("D2admin/user", ["info"]),
  },
  methods: {
    ...mapActions("D2admin/account", ["logout"]),
    /**
     * @description 登出
     */
    logOff() {
      this.logout({
        confirm: true,
      });
    },
  },
};
</script>
