<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Layout } from 'ant-design-vue'
import GlobalHeader from '@/components/GlobalHeader.vue'
import GlobalFooter from '@/components/GlobalFooter.vue'

const route = useRoute()

const selectedKeys = computed(() => [route.path])
</script>

<template>
  <Layout class="basic-layout">
    <Layout.Header class="basic-layout-header">
      <GlobalHeader :selected-keys="selectedKeys" />
    </Layout.Header>
    <Layout.Content class="basic-layout-content">
      <RouterView />
    </Layout.Content>
    <Layout.Footer class="basic-layout-footer">
      <GlobalFooter />
    </Layout.Footer>
  </Layout>
</template>

<style scoped>
.basic-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.basic-layout-header {
  padding: 0;
  height: auto;
  line-height: 1;
  flex-shrink: 0;
}

.basic-layout-content {
  flex: 1;
  padding: 24px;
  padding-bottom: 72px; /* 为固定底部 Footer 留出空间 */
  overflow: auto;
}

.basic-layout-footer {
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .basic-layout-content {
    padding: 16px;
  }
}
</style>
