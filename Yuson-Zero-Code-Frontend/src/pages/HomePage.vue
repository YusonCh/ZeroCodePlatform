<template>
  <div class="main-content">
    <!-- 首页内容 -->
  </div>
</template>

<script setup lang="ts">
import { healthCheck } from '@/api/healthTest.ts'

healthCheck().then((res) => {
  console.log(res)
})
</script>

<style scoped>
.main-content {
  max-width: 1200px;
  padding: 24px;
  background: white;
  margin: 16px auto 56px;
}
</style>
