<template>
  <el-dropdown size="small" class="hc-mr">
    <span class="btn-text">{{ userState.info.username ? `${$t("layout.hello")} ${userState.info.username}` : "login"
      }}</span>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item @click="logOff">
          <hc-icon name="power-off" class="hc-mr-5" />
          {{ $t("layout.logout") }}
        </el-dropdown-item>
        <el-dropdown-item @click="resetPassword">
          <hc-icon name="key" class="hc-mr-5" />
          {{ $t('layout.updatePassword') }}
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
    <PasswordUpdate v-model:visible="passwordVisible" />
  </el-dropdown>
</template>

<script setup>
import { ref } from "vue";
import { userState, userStore } from "@/store/modules/user.js";
import PasswordUpdate from "./components/password-update.vue";

const passwordVisible = ref(false);

/**
 * @description 登出
 */
const logOff = () => {
  userStore.logout({
    confirm: true,
  });
};

/**
 * @description 修改密码
 */
const resetPassword = () => {
  passwordVisible.value = true;
};

</script>
