<script setup lang="ts">
import { useLoginUserStore } from '@/stores/loginUser'

const loginUserStore = useLoginUserStore()
</script>

<template>
  <div class="user-profile-page">
    <h2>个人信息</h2>
    <div v-if="loginUserStore.loginUser.id" class="profile-card">
      <a-avatar :size="64" :src="loginUserStore.loginUser?.userAvatar" />
      <div class="profile-info">
        <p><strong>用户名：</strong>{{ loginUserStore.loginUser?.userName ?? '无名' }}</p>
        <p><strong>账号：</strong>{{ loginUserStore.loginUser?.userAccount }}</p>
        <p v-if="loginUserStore.loginUser?.userProfile"><strong>简介：</strong>{{ loginUserStore.loginUser.userProfile }}</p>
      </div>
    </div>
    <div v-else class="tip">请先登录</div>
  </div>
</template>

<style scoped>
.user-profile-page {
  max-width: 480px;
  margin: 24px auto;
  padding: 24px;
}
.user-profile-page h2 {
  margin-bottom: 20px;
}
.profile-card {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  padding: 20px;
  background: #fafafa;
  border-radius: 8px;
}
.profile-info p {
  margin: 8px 0;
}
.tip {
  color: #999;
}
</style>
