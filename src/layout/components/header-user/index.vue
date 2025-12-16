<template>
  <el-dropdown size="small" class="hc-mr">
    <span class="btn-text">{{
      userState.info.nickname
        ? `${$t("layout.hello")} ${userState.info.nickname}`
        : "login"
    }}</span>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item @click="logOff">
          <hc-icon name="power-off" class="hc-mr-5" />
          {{ $t("layout.logout") }}
        </el-dropdown-item>
        <!-- <el-dropdown-item @click.native="resetPassword">
          <hc-icon name="key" class="hc-mr-5"/>
          {{$t('layout.updatePassword')}}
        </el-dropdown-item> -->
      </el-dropdown-menu>
    </template>
    <!-- <hc-password-update-dialog v-if="updatePassowrdVisible" ref="updatePassowrd"/> -->
  </el-dropdown>
</template>

<script setup >
import { userState, userStore } from "@/store/modules/user.js";
/**
 * @description 登出
 */
const logOff = () => {
  userStore.logout({
    confirm: true,
  });
};
</script>
