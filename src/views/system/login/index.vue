<template>
  <div class="page-login">
    <!-- 背景动画层 -->
    <div class="page-login--layer page-login--layer-area">
      <ul class="circles">
        <li v-for="n in 10" :key="n"></li>
      </ul>
    </div>

    <!-- 时间显示层 -->
    <div class="page-login--layer page-login--layer-time flex-def main-center cross-center">
      {{ time }}
    </div>

    <!-- 内容层 -->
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

          <!-- 登录/注册切换 -->
          <div class="login-tabs">
            <button :class="['tab-button', { 'active': activeTab === 'login' }]" @click="activeTab = 'login'">
              登录
            </button>
            <button :class="['tab-button', { 'active': activeTab === 'register' }]" @click="activeTab = 'register'">
              注册
            </button>
          </div>

          <!-- 登录表单 -->
          <el-form v-if="activeTab === 'login'" ref="loginFormRef" size="large" label-position="top" :model="loginForm" :rules="loginRules" class="login-form">
            <el-form-item prop="username">
              <el-input v-model="loginForm.username" :placeholder="$t('login.form.placeholderUsername')" >
                <template #prepend>
                  <hc-icon name="user-circle-o" />
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-input v-model="loginForm.password" type="password" :placeholder="$t('login.form.placeholderPassword')" >
                <template #prepend>
                  <hc-icon name="keyboard-o" />
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="code">
              <div class="captcha-container">
                <el-input type="text" v-model="loginForm.code" :placeholder="$t('login.form.placeholderCaptcha')" >
                  <template #prepend>
                    <hc-icon name="shield" />
                  </template>
                </el-input>
                <img class="login-code" :src="captchaUrl" @click="refreshCaptcha" alt="验证码">
              </div>
            </el-form-item>

            <div class="login-options">
              <el-checkbox v-model="rememberMe">记住我</el-checkbox>
              <a class="forgot-password" @click="handleForgotPassword">忘记密码？</a>
            </div>

            <el-button size="large" class="login-button" @click="handleLogin" type="primary" :loading="isLoadingRef">
              {{ $t("login.form.textSubmitButton") }}
            </el-button>
          </el-form>

          <!-- 注册表单 -->
          <el-form v-else ref="registerFormRef" size="large" label-position="top" :model="registerForm" :rules="registerRules" class="register-form">
            <el-form-item prop="username">
              <el-input v-model="registerForm.username" placeholder="请输入用户名">
                <template #prepend>
                  <hc-icon name="user" />
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="email">
              <el-input v-model="registerForm.email" placeholder="请输入邮箱">
                <template #prepend>
                  <hc-icon name="envelope" />
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-input v-model="registerForm.password" type="password" placeholder="请输入密码">
                <template #prepend>
                  <hc-icon name="lock" />
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-input v-model="registerForm.confirmPassword" type="password" placeholder="请确认密码">
                <template #prepend>
                  <hc-icon name="lock" />
                </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="code">
              <div class="captcha-container">
                <el-input type="text" v-model="registerForm.code" placeholder="请输入验证码">
                  <template #prepend>
                    <hc-icon name="shield" />
                  </template>
                </el-input>
                <img class="login-code" :src="captchaUrl" @click="refreshCaptcha" alt="验证码">
              </div>
            </el-form-item>

            <el-button size="large" class="register-button" @click="handleRegister" type="success"
              :loading="isLoadingRef">
              注册
            </el-button>
          </el-form>

          <!-- 第三方登录 -->
          <div class="social-login" v-if="activeTab === 'login'">
            <div class="divider">
              <span>或使用第三方登录</span>
            </div>
            <div class="social-buttons">
              <el-button class="social-button wechat" circle>
                <hc-icon name="wechat" />
              </el-button>
              <el-button class="social-button qq" circle>
                <hc-icon name="qq" />
              </el-button>
              <el-button class="social-button weibo" circle>
                <hc-icon name="weibo" />
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 忘记密码对话框 -->
    <el-dialog v-model="forgotPasswordVisible" title="忘记密码" width="400px">
      <el-form :model="forgotForm" :rules="forgotRules" ref="forgotFormRef">
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="forgotForm.email" placeholder="请输入注册邮箱" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="forgotPasswordVisible = false">取消</el-button>
        <el-button type="primary" @click="handleResetPassword">发送重置邮件</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { debounce } from "lodash";
import { ref, reactive } from "vue";
import { onBeforeUnmount, onMounted } from "@vue/runtime-core";
import { useRouter } from "vue-router";
import { sysAccountService } from "@/API/system.js";
import { userStore } from "@/store/modules/user.js";
import util from "@/libs/util.js";
import { ElMessage } from 'element-plus';

// 响应式数据
const isLoadingRef = ref(false);
const activeTab = ref('login');
const forgotPasswordVisible = ref(false);
const captchaUrl = ref('./image/login-code.png');
const rememberMe = ref(false);

const router = useRouter();

// 表单数据
const loginForm = reactive({
  username: "",
  password: "",
  code: ""
});

const registerForm = reactive({
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
  code: ""
});

const forgotForm = reactive({
  email: ""
});

// 表单引用
const loginFormRef = ref(null);
const registerFormRef = ref(null);
const forgotFormRef = ref(null);

// 时间显示
const time = ref(util.dateFormat('HH:mm:SS', new Date()));
let timer = null;

// 验证规则
const loginRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" }
  ],
  code: [
    { required: true, message: "请输入验证码", trigger: "blur" }
  ]
};

const registerRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 3, max: 20, message: "用户名长度在 3 到 20 个字符", trigger: "blur" }
  ],
  email: [
    { required: true, message: "请输入邮箱", trigger: "blur" },
    { type: 'email', message: "请输入正确的邮箱格式", trigger: 'blur' }
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, message: "密码长度不能少于6位", trigger: "blur" }
  ],
  confirmPassword: [
    { required: true, message: "请确认密码", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入密码不一致'));
        } else {
          callback();
        }
      },
      trigger: 'blur'
    }
  ],
  code: [
    { required: true, message: "请输入验证码", trigger: "blur" }
  ]
};

const forgotRules = {
  email: [
    { required: true, message: "请输入邮箱", trigger: "blur" },
    { type: 'email', message: "请输入正确的邮箱格式", trigger: 'blur' }
  ]
};

// 方法
const handleLogin = debounce(async () => {
  if (!loginFormRef.value) return;

  try {
    const valid = await loginFormRef.value.validate();
    if (!valid) return;

    isLoadingRef.value = true;
    const { username, password, code } = loginForm;

    const response = await sysAccountService.login({
      email: username.trim(),
      password,
      code
    });

    await userStore.login(response.data);

    // 记住我功能
    if (rememberMe.value) {
      localStorage.setItem('rememberedUser', username);
    }

    ElMessage.success('登录成功');
    router.replace(router.currentRoute.value.query.redirect || "/");

  } catch (error) {
    ElMessage.error(error.message || '登录失败');
    refreshCaptcha(); // 登录失败刷新验证码
  } finally {
    isLoadingRef.value = false;
  }
}, 300);

const handleRegister = debounce(async () => {
  if (!registerFormRef.value) return;

  try {
    const valid = await registerFormRef.value.validate();
    if (!valid) return;

    isLoadingRef.value = true;

    // 调用注册API
    await sysAccountService.register(registerForm);

    ElMessage.success('注册成功，请登录');
    activeTab.value = 'login';

    // 清空注册表单
    Object.keys(registerForm).forEach(key => {
      registerForm[key] = '';
    });

  } catch (error) {
    ElMessage.error(error.message || '注册失败');
    refreshCaptcha();
  } finally {
    isLoadingRef.value = false;
  }
}, 300);

const handleForgotPassword = () => {
  forgotPasswordVisible.value = true;
};

const handleResetPassword = async () => {
  if (!forgotFormRef.value) return;

  try {
    const valid = await forgotFormRef.value.validate();
    if (!valid) return;

    // 调用重置密码API
    await sysAccountService.forgotPassword(forgotForm.email);

    ElMessage.success('重置密码邮件已发送，请查收');
    forgotPasswordVisible.value = false;
    forgotForm.email = '';

  } catch (error) {
    ElMessage.error(error.message || '发送失败');
  }
};

const refreshCaptcha = () => {
  // 在实际项目中，这里应该调用获取验证码的API
  captchaUrl.value = `./image/login-code.png?t=${Date.now()}`;
};

const refreshTime = () => {
  time.value = util.dateFormat('HH:mm:SS', new Date());
};

// 生命周期
onMounted(() => {
  timer = setInterval(refreshTime, 1000);

  // 检查是否有记住的用户名
  const rememberedUser = localStorage.getItem('rememberedUser');
  if (rememberedUser) {
    loginForm.username = rememberedUser;
    rememberMe.value = true;
  }
});

onBeforeUnmount(() => {
  clearInterval(timer);
});
</script>

<style lang="scss" scoped>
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

    // 背景动画保持不变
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

  // 时间显示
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
      padding: 35px 65px;
      box-sizing: border-box;
      margin-bottom: 103px;
      border: 1px solid #e9e9e9;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

      .page-login-logo {
        padding: 25px 0;
        text-align: center;

        img {
          width: 240px;
        }
      }

      // 登录注册切换
      .login-tabs {
        display: flex;
        margin-bottom: 30px;
        border-bottom: 1px solid #e8e8e8;

        .tab-button {
          flex: 1;
          padding: 12px;
          background: none;
          border: none;
          font-size: 16px;
          color: #666;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;

          &.active {
            color: #1890ff;
            font-weight: 600;

            &::after {
              content: '';
              position: absolute;
              bottom: -1px;
              left: 0;
              right: 0;
              height: 2px;
              background: #1890ff;
            }
          }

          &:hover {
            color: #1890ff;
          }
        }
      }

      // 验证码容器
      .captcha-container {
        display: flex;
        gap: 10px;

        .login-code {
          height: 40px;
          cursor: pointer;
          border-radius: 4px;
          border: 1px solid #dcdfe6;
        }
      }

      // 登录选项
      .login-options {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        font-size: 14px;

        .forgot-password {
          color: #1890ff;
          cursor: pointer;
          text-decoration: none;

          &:hover {
            text-decoration: underline;
          }
        }
      }

      .login-button,
      .register-button {
        width: 100%;
        margin-top: 10px;
      }

      // 第三方登录
      .social-login {
        margin-top: 30px;
        padding-top: 20px;
        border-top: 1px solid #e8e8e8;

        .divider {
          text-align: center;
          margin-bottom: 20px;
          color: #999;
          font-size: 14px;
          position: relative;

          &::before,
          &::after {
            content: '';
            position: absolute;
            top: 50%;
            width: 30%;
            height: 1px;
            background: #e8e8e8;
          }

          &::before {
            left: 0;
          }

          &::after {
            right: 0;
          }
        }

        .social-buttons {
          display: flex;
          justify-content: center;
          gap: 15px;

          .social-button {
            width: 44px;
            height: 44px;
            font-size: 18px;

            &.wechat {
              color: #07c160;
              border-color: #07c160;

              &:hover {
                background: #07c160;
                color: white;
              }
            }

            &.qq {
              color: #12b7f5;
              border-color: #12b7f5;

              &:hover {
                background: #12b7f5;
                color: white;
              }
            }

            &.weibo {
              color: #e6162d;
              border-color: #e6162d;

              &:hover {
                background: #e6162d;
                color: white;
              }
            }
          }
        }
      }
    }
  }
}
</style>
