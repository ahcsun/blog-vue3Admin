<template>
  <div class="page-login">
    <div class="login-body">
      <div class="page-login--form">
        <div class="title">
          <div class="logo">
            <a href="javascript:;"><img src="./image/logo03.png" alt="hc" /></a>
          </div>
        </div>
        <el-form
          ref="formObj"
          label-position="top"
          :model="loginForm"
          :rules="rules"
        >
          <el-form-item prop="username">
            <span>{{ $t("login.form.placeholderUsername") }}</span>
            <el-input
              v-model="loginForm.username"
              :placeholder="$t('login.form.placeholderUsername')"
            >
            </el-input>
          </el-form-item>
          <el-form-item prop="password">
            <span>{{ $t("login.form.placeholderPassword") }}</span>
            <el-input
              v-model="loginForm.password"
              type="password"
              :placeholder="$t('login.form.placeholderPassword')"
            >
            </el-input>
          </el-form-item>
          <el-button
            size="default"
            @click="loginSubmit(formObj)"
            type="primary"
            class="button-login"
            :loading="isLoadingRef"
          >
            {{ $t("login.form.textSubmitButton") }}
          </el-button>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { debounce } from "lodash";
import { ref, reactive } from "vue";
import { useRouter, useRoute } from "vue-router";
import { sysAccountService } from "@/API/system.js";
import { userStore } from "@/store/modules/user.js"

const isLoadingRef = ref(false),
  router = useRouter(),
  route = useRoute();

let loginForm = reactive({
    username: "15010157752@163.com",
    password: "hc123456",
  }),
  formObj = ref(),
  rules = reactive({
    username: [
      {
        required: true,
        message: "请输入用户名",
        trigger: "blur",
      },
    ],
    password: [
      {
        required: true,
        message: "请输入密码",
        trigger: "blur",
      },
    ],
  });

const loginSubmit = debounce((formObj) => {
  isLoadingRef.value = true;
  formObj.validate(async (valid) => {
    if (!valid) {
      return false;
    }
    const { username, password } = loginForm;
    sysAccountService
      .login({ email: username.trim(), password })
      .then((response) => {
        userStore.login(response.data).then(() => {
          // 重定向对象不存在则返回顶层路径
          router.replace(router.currentRoute.value.query.redirect || "/");
          isLoadingRef.value = false;
        });
      })
      .catch((error) => {
        isLoadingRef.value = false;
        new Error(error);
      });
  });
});

</script>

<style lang="scss">
.page-login {
  height: 100%;
  background-color: #fafafa;
  min-width: 1200px;
  .login-body {
    width: 1200px;
    margin: 0 auto;
    height: calc(100% - 150px);
    min-height: 600px;
    position: relative; // background-image: url("./image/zndx.png");
    background-repeat: no-repeat;
    background-position: left center;
    height: 100%;
    .page-login--form {
      background-color: #fff;
      width: 430px;
      height: 546px;
      position: absolute;
      left: 50%;
      top: 45%;
      transform: translateX(-50%) translateY(-50%);
      padding: 35px 65px;
      box-sizing: border-box;
      margin-bottom: 64px;
      border: 1px solid #e9e9e9;
      border-radius: 4px;
      .title {
        font-size: 32px;
        line-height: 1.2;
        padding: 25px 0;
        color: #262626;
        text-align: center;
        .logo {
          max-width: 320px;
          margin: 0 auto;
          text-align: center;
          a {
            display: inline-block;
            img {
              width: 100%;
              height: 60px;
              vertical-align: bottom;
            }
          }
        }
      }
      .el-input-group__append,
      .fa {
        display: inline-block;
        font: normal normal normal 14px/1 FontAwesome;
        font-size: 12px;
        text-rendering: auto;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }
      .select {
        width: 100%;
      }
    }
    .el-button--primary {
      width: 100%;
      line-height: 40px;
      height: 40px;
      font-size: 12px;
      padding: 0 20px;
      background-color: #409eff;
      border-radius: 20px;
      margin-top: 10px;
    }
    .language {
      width: auto;
      height: 30px;
      position: absolute;
      top: 0;
      right: 0;
      line-height: 30px;
      padding: 0 5px 0 10px;
      font-size: 12px;
      background-color: #f6f6f6;
      border-radius: 0 0 0 20px;
      cursor: pointer;
      i {
        font-size: 11px;
      }
    }
  }
}
</style>
