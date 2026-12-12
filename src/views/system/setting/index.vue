<template>
  <hc-container v-loading="loading">
    <div class="settings-sections">
      <el-card shadow="never" class="hc-mb"><template #header>基本设置</template>
        <el-form :model="settings.basic" label-width="120px" style="max-width: 640px;">
          <el-form-item label="系统名称">
            <el-input v-model="settings.basic.system_name" />
          </el-form-item>
          <el-form-item label="系统版本">
            <el-input v-model="settings.basic.system_version" readonly />
          </el-form-item>
          <el-form-item label="管理员邮箱">
            <el-input v-model="settings.basic.admin_email" type="email" />
          </el-form-item>
          <el-form-item label="系统语言">
            <el-select v-model="settings.basic.language" style="width: 100%;">
              <el-option label="中文" value="zh-CN" />
              <el-option label="English" value="en-US" />
            </el-select>
          </el-form-item>
          <el-form-item label="时区">
            <el-select v-model="settings.basic.timezone" style="width: 100%;">
              <el-option label="北京时间 (UTC+8)" value="Asia/Shanghai" />
              <el-option label="UTC" value="UTC" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button v-if="canEdit" type="primary" :loading="saving" @click="save('basic')">保存基本设置</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <el-card shadow="never" class="hc-mb"><template #header>安全设置</template>
        <el-form :model="settings.security" label-width="140px" style="max-width: 640px;">
          <el-form-item label="密码复杂度">
            <el-switch v-model="settings.security.password_complexity" />
          </el-form-item>
          <el-form-item label="密码有效期">
            <el-input-number v-model="settings.security.password_expiry_days" :min="0" :max="365" />
            <span class="text-desc hc-ml-5">天，0 表示永不过期</span>
          </el-form-item>
          <el-form-item label="登录失败锁定">
            <el-input-number v-model="settings.security.max_login_attempts" :min="0" :max="10" />
            <span class="text-desc hc-ml-5">次</span>
          </el-form-item>
          <el-form-item label="会话超时">
            <el-input-number v-model="settings.security.session_timeout" :min="5" :max="480" />
            <span class="text-desc hc-ml-5">分钟</span>
          </el-form-item>
          <el-form-item label="双因素认证">
            <el-switch v-model="settings.security.two_factor_auth" />
          </el-form-item>
          <el-form-item>
            <el-button v-if="canEdit" type="primary" :loading="saving" @click="save('security')">保存安全设置</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <el-card shadow="never" class="hc-mb"><template #header>通知设置</template>
        <el-form :model="settings.notification" label-width="140px" style="max-width: 640px;">
          <el-form-item label="邮件通知">
            <el-switch v-model="settings.notification.email_enabled" />
          </el-form-item>
          <el-form-item label="SMTP 服务器">
            <el-input v-model="settings.notification.smtp_server" />
          </el-form-item>
          <el-form-item label="SMTP 端口">
            <el-input-number v-model="settings.notification.smtp_port" :min="1" :max="65535" />
          </el-form-item>
          <el-form-item label="发件邮箱">
            <el-input v-model="settings.notification.sender_email" />
          </el-form-item>
          <el-form-item label="系统告警">
            <el-switch v-model="settings.notification.system_alerts" />
          </el-form-item>
          <el-form-item label="安全事件">
            <el-switch v-model="settings.notification.security_events" />
          </el-form-item>
          <el-form-item>
            <el-button v-if="canEdit" type="primary" :loading="saving" @click="save('notification')">保存通知设置</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </hc-container>
</template>

<script setup>
import { reactive, ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { sysSystemService } from "@/API/system.js";
import { hasPermission } from "@/store/modules/permission.js";

const loading = ref(false);
const saving = ref(false);
const canEdit = hasPermission("system:settings");

const settings = reactive({
  basic: {
    system_name: "",
    system_version: "1.1",
    admin_email: "",
    language: "zh-CN",
    timezone: "Asia/Shanghai",
  },
  security: {
    password_complexity: true,
    password_expiry_days: 0,
    max_login_attempts: 5,
    session_timeout: 60,
    two_factor_auth: false,
  },
  notification: {
    email_enabled: false,
    smtp_server: "",
    smtp_port: 465,
    sender_email: "",
    system_alerts: true,
    security_events: true,
  },
});

async function load() {
  loading.value = true;
  try {
    const res = await sysSystemService.getSettings();
    Object.keys(settings).forEach((group) => {
      Object.assign(settings[group], res.data?.[group] || {});
    });
  } finally {
    loading.value = false;
  }
}

async function save(group) {
  saving.value = true;
  try {
    const res = await sysSystemService.saveSettings({ [group]: settings[group] });
    Object.assign(settings[group], res.data?.settings?.[group] || {});
    ElMessage.success("保存成功");
  } finally {
    saving.value = false;
  }
}

onMounted(load);
</script>

