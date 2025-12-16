<template>
    <hc-container>
        <el-tabs v-model="settingsTab">
            <el-tab-pane label="基本设置" name="basic">
                <el-form :model="systemSettings" label-width="120px">
                    <el-form-item label="系统名称">
                        <el-input v-model="systemSettings.name"></el-input>
                    </el-form-item>
                    <el-form-item label="系统版本">
                        <el-input v-model="systemSettings.version" disabled></el-input>
                    </el-form-item>
                    <el-form-item label="管理员邮箱">
                        <el-input v-model="systemSettings.adminEmail"></el-input>
                    </el-form-item>
                    <el-form-item label="系统语言">
                        <el-select v-model="systemSettings.language">
                            <el-option label="中文" value="zh-CN"></el-option>
                            <el-option label="英文" value="en-US"></el-option>
                        </el-select>
                    </el-form-item>
                    <el-form-item label="时区设置">
                        <el-select v-model="systemSettings.timezone">
                            <el-option label="北京时间 (UTC+8)" value="Asia/Shanghai"></el-option>
                            <el-option label="格林威治时间 (UTC+0)" value="UTC"></el-option>
                        </el-select>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" @click="saveSystemSettings">保存设置</el-button>
                    </el-form-item>
                </el-form>
            </el-tab-pane>

            <el-tab-pane label="安全设置" name="security">
                <el-form :model="securitySettings" label-width="120px">
                    <el-form-item label="密码策略">
                        <el-checkbox v-model="securitySettings.passwordComplexity">启用密码复杂度要求</el-checkbox>
                    </el-form-item>
                    <el-form-item label="密码有效期">
                        <el-input-number v-model="securitySettings.passwordExpiryDays" :min="0"
                            :max="365"></el-input-number>
                        <span style="margin-left: 10px;">天 (0表示永不过期)</span>
                    </el-form-item>
                    <el-form-item label="登录失败锁定">
                        <el-input-number v-model="securitySettings.maxLoginAttempts" :min="0"
                            :max="10"></el-input-number>
                        <span style="margin-left: 10px;">次失败后锁定账户</span>
                    </el-form-item>
                    <el-form-item label="会话超时">
                        <el-input-number v-model="securitySettings.sessionTimeout" :min="5"
                            :max="480"></el-input-number>
                        <span style="margin-left: 10px;">分钟</span>
                    </el-form-item>
                    <el-form-item label="双因素认证">
                        <el-switch v-model="securitySettings.twoFactorAuth"></el-switch>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" @click="saveSecuritySettings">保存设置</el-button>
                    </el-form-item>
                </el-form>
            </el-tab-pane>

            <el-tab-pane label="通知设置" name="notification">
                <el-form :model="notificationSettings" label-width="120px">
                    <el-form-item label="邮件通知">
                        <el-switch v-model="notificationSettings.emailEnabled"></el-switch>
                    </el-form-item>
                    <el-form-item label="SMTP服务器">
                        <el-input v-model="notificationSettings.smtpServer"
                            :disabled="!notificationSettings.emailEnabled"></el-input>
                    </el-form-item>
                    <el-form-item label="SMTP端口">
                        <el-input-number v-model="notificationSettings.smtpPort"
                            :disabled="!notificationSettings.emailEnabled"></el-input-number>
                    </el-form-item>
                    <el-form-item label="发件人邮箱">
                        <el-input v-model="notificationSettings.senderEmail"
                            :disabled="!notificationSettings.emailEnabled"></el-input>
                    </el-form-item>
                    <el-form-item label="系统告警">
                        <el-checkbox v-model="notificationSettings.systemAlerts"
                            :disabled="!notificationSettings.emailEnabled">系统异常时发送邮件</el-checkbox>
                    </el-form-item>
                    <el-form-item label="安全事件">
                        <el-checkbox v-model="notificationSettings.securityEvents"
                            :disabled="!notificationSettings.emailEnabled">安全事件时发送邮件</el-checkbox>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" @click="saveNotificationSettings">保存设置</el-button>
                    </el-form-item>
                </el-form>
            </el-tab-pane>
        </el-tabs>
    </hc-container>
</template>

<script setup>
import { ref } from 'vue';
// 设置标签页
const settingsTab = ref('basic');
const systemSettings = ref({
    name: '企业管理系统',
    version: 'v2.1.0',
    adminEmail: 'admin@company.com',
    language: 'zh-CN',
    timezone: 'Asia/Shanghai'
});

const securitySettings = ref({
    passwordComplexity: true,
    passwordExpiryDays: 90,
    maxLoginAttempts: 5,
    sessionTimeout: 30,
    twoFactorAuth: false
});

const notificationSettings = ref({
    emailEnabled: true,
    smtpServer: 'smtp.company.com',
    smtpPort: 587,
    senderEmail: 'noreply@company.com',
    systemAlerts: true,
    securityEvents: true
});

const saveSystemSettings = () => {
    ElMessage.success('系统设置已保存');
};

const saveSecuritySettings = () => {
    ElMessage.success('安全设置已保存');
};

const saveNotificationSettings = () => {
    ElMessage.success('通知设置已保存');
};
</script>