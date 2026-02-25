<script setup lang="ts">
</script>

<template>
  <footer class="global-footer">
    原创项目 by Yuson
  </footer>
</template>

<style scoped>
.global-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px 24px;
  text-align: center;
  color: rgba(0, 0, 0, 0.45);
  font-size: 14px;
  background: #fafafa;
  border-top: 1px solid #f0f0f0;
  z-index: 10;
}

@media (max-width: 768px) {
  .global-footer {
    padding: 12px 16px;
    font-size: 12px;
  }
}
</style>
