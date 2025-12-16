<template>
  <div class="page-login">
    <div class="page-login--layer page-login--layer-area">
      <ul class="circles">
        <li v-for="n in 10" :key="n"></li>
      </ul>
    </div>
    <div class="page-login--layer page-login--layer-time flex-def main-center cross-center">
      {{ time }}
    </div>
    <div class="page-login--content flex-def dir-top">
      <!-- 顶部文本 -->
      <div class="page-login--content-header">
        <p class="page-login--content-header-motto">
          {{ $t('login.motto') }}
        </p>
      </div>
      <!-- 主体内容 -->
      <div class="corss-center flex-def main-center cross-center flex-box-1">
        <div class="page-login--content-main">
          <!-- logo -->
          <div class="page-login-logo">
            <img src="./image/logo03.png" alt="hc" />
          </div>
          <!-- 表单 -->
          <el-form ref="formObj" size="large" label-position="top" :model="loginForm" :rules="rules">
            <el-form-item prop="username">
              <el-input v-model="loginForm.username" :placeholder="$t('login.form.placeholderUsername')">
                <template #prepend>
                  <hc-icon name="user-circle-o" />
                </template>
              </el-input>
            </el-form-item>
            <el-form-item prop="password">
              <el-input v-model="loginForm.password" type="password" :placeholder="$t('login.form.placeholderPassword')">
                <template #prepend>
                  <hc-icon name="keyboard-o" />
                </template>
              </el-input>
            </el-form-item>
            <el-form-item prop="code">
              <el-input type="text" v-model="loginForm.code" :placeholder="$t('login.form.placeholderCaptcha')">
                <template #append>
                  <img class="login-code" src="./image/login-code.png">
                </template>
              </el-input>
            </el-form-item>
            <el-button size="large" class="login-botton" @click="loginSubmit(formObj)" type="primary" :loading="isLoadingRef">
              {{ $t("login.form.textSubmitButton") }}
            </el-button>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { debounce } from "lodash";
import { ref, reactive } from "vue";
import { onBeforeUnmount } from "@vue/runtime-core";
import { useRouter } from "vue-router";
import { sysAccountService } from "@/API/system.js";
import { userStore } from "@/store/modules/user.js";
import util from "@/libs/util.js";

const isLoadingRef = ref(false),
  router = useRouter();

let loginForm = reactive({
  username: "ahcsun@outlook.com", //ahcsun@outlook.com
  password: "hc123456@", //hc123456@
}),
  formObj = ref(null),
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
  }),
  time = ref(util.dateFormat('HH:mm:SS', new Date())),timer = null;

const loginSubmit = debounce((formObj) => {
  formObj.validate(async (valid) => {
    if (!valid) {
      return false;
    }
    isLoadingRef.value = true;
    const { username, password } = loginForm;
    sysAccountService.login({ email: username.trim(), password })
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

timer = setInterval(refreshTime, 1000);

onBeforeUnmount(()=>{
  // 取消定时器
  clearInterval(timer);
})

function refreshTime() {
   time.value =  util.dateFormat('HH:mm:SS', new Date());
};

</script>

<style lang="scss">
.page-login {
  @extend %unable-select;
  height: 100%;
  background-color: #F0F2F5;

  // 层
  .page-login--layer {
    @extend %full;
    overflow: auto;
  }

  .page-login--layer-area {
    overflow: hidden;

    // 背景
    .circles {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      margin: 0px;
      padding: 0px;

      li {
        position: absolute;
        display: block;
        list-style: none;
        width: 20px;
        height: 20px;
        background: #fff;
        animation: animate 25s linear infinite;
        bottom: -200px;

        @keyframes animate {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
            border-radius: 0;
          }

          100% {
            transform: translateY(-1000px) rotate(720deg);
            opacity: 0;
            border-radius: 50%;
          }
        }

        &:nth-child(1) {
          left: 15%;
          width: 80px;
          height: 80px;
          animation-delay: 0s;
        }

        &:nth-child(2) {
          left: 5%;
          width: 20px;
          height: 20px;
          animation-delay: 2s;
          animation-duration: 12s;
        }

        &:nth-child(3) {
          left: 70%;
          width: 20px;
          height: 20px;
          animation-delay: 4s;
        }

        &:nth-child(4) {
          left: 40%;
          width: 60px;
          height: 60px;
          animation-delay: 0s;
          animation-duration: 18s;
        }

        &:nth-child(5) {
          left: 65%;
          width: 20px;
          height: 20px;
          animation-delay: 0s;
        }

        &:nth-child(6) {
          left: 75%;
          width: 150px;
          height: 150px;
          animation-delay: 3s;
        }

        &:nth-child(7) {
          left: 35%;
          width: 200px;
          height: 200px;
          animation-delay: 7s;
        }

        &:nth-child(8) {
          left: 50%;
          width: 25px;
          height: 25px;
          animation-delay: 15s;
          animation-duration: 45s;
        }

        &:nth-child(9) {
          left: 20%;
          width: 15px;
          height: 15px;
          animation-delay: 2s;
          animation-duration: 35s;
        }

        &:nth-child(10) {
          left: 85%;
          width: 150px;
          height: 150px;
          animation-delay: 0s;
          animation-duration: 11s;
        }
      }
    }
  }

  // 时间
  .page-login--layer-time {
    font-size: 24em;
    font-weight: bold;
    color: rgba(0, 0, 0, 0.03);
    overflow: hidden;
  }

  // 登陆页面控件的容器
  .page-login--content {
    width: 1200px;
    height: 100%;
    margin: 0 auto;
    min-height: 600px;
    position: relative;

    // header
    .page-login--content-header {
      padding: 1em 0;

      .page-login--content-header-motto {
        margin: 0px;
        padding: 0px;
        color: $color-text-normal;
        text-align: center;
        font-size: 12px;
      }
    }

    .page-login--content-main {
      background-color: #fff;
      width: 430px;
      padding: 35px 65px 170px;
      box-sizing: border-box;
      margin-bottom: 103px;
      border: 1px solid #e9e9e9;
      border-radius: 4px;

      .page-login-logo {
        padding: 25px 0;
        text-align: center;

        img {
          width: 240px;
        }
      }

      .login-code {
        height: 38px;
        display: block;
        margin: 0px -20px;
        border-top-right-radius: 2px;
        border-bottom-right-radius: 2px;
      }

      .login-botton {
        width: 100%;
      }
    }

  }
}
</style>
