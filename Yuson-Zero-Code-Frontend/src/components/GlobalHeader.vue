<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Menu, Dropdown } from 'ant-design-vue'
import type { MenuProps } from 'ant-design-vue'
import { message } from 'ant-design-vue'
import { DownOutlined } from '@ant-design/icons-vue'
import { useLoginUserStore } from '@/stores/loginUser'
import { useCanAccessAdmin } from '@/access'
import { userLogout } from '@/api/userController'

const loginUserStore = useLoginUserStore()
const canAccessAdmin = useCanAccessAdmin()


export interface MenuItemConfig {
  key: string
  path: string
  label: string
}

const props = withDefaults(
  defineProps<{
    selectedKeys?: string[]
    menuItems?: MenuItemConfig[]
  }>(),
  {
    selectedKeys: () => [],
    menuItems: () => [
      { key: 'home', path: '/', label: '首页' },
      { key: 'about', path: '/about', label: '关于' },
    ],
  }
)

const router = useRouter()

// 以 access.ts 权限为准：有管理员权限时显示「用户管理」
const effectiveMenuItems = computed(() => {
  const items = [...props.menuItems]
  if (canAccessAdmin.value) {
    items.push({ key: '/admin/userManage', path: '/admin/userManage', label: '用户管理' })
  }
  return items
})

const menuItemsForMenu = computed(() =>
  effectiveMenuItems.value.map((item) => ({
    key: item.key,
    label: item.label,
  }))
)

const handleMenuSelect: MenuProps['onClick'] = ({ key }) => {
  const item = effectiveMenuItems.value.find((i) => i.key === key)
  if (item?.path) {
    router.push(item.path)
  }
}

const onLogoError = (e: Event) => {
  const target = e.target as HTMLImageElement
  if (target) target.style.display = 'none'
}

const goLogin = () => {
  router.push('/user/login')
}

const userMenuItems = [
  { key: 'profile', label: '个人信息' },
  { key: 'logout', label: '退出', danger: true },
]

const handleUserMenuClick = ({ key }: { key: string }) => {
  if (key === 'profile') {
    router.push('/user/profile')
  } else if (key === 'logout') {
    userLogout()
      .then(() => {
        loginUserStore.setLoginUser({ userName: '未登录' })
        message.success('已退出登录')
        router.push('/')
      })
      .catch(() => {
        loginUserStore.setLoginUser({ userName: '未登录' })
        router.push('/')
      })
  }
}
</script>

<template>
  <header class="global-header">
    <div class="global-header-left">
      <router-link to="/" class="global-header-brand">
        <img
          src="@/assets/logo.png"
          alt="Logo"
          class="global-header-logo"
          @error="onLogoError"
        />
        <span class="global-header-title">零代码平台</span>
      </router-link>
      <Menu
        :selectedKeys="selectedKeys"
        mode="horizontal"
        :items="menuItemsForMenu"
        class="global-header-menu"
        @click="handleMenuSelect"
      />
    </div>

    <div class="global-header-right">
      <a-dropdown v-if="loginUserStore.loginUser.id" :trigger="['click']">
        <div class="user-info user-info-trigger">
          <a-avatar class="user-avatar" :src="loginUserStore.loginUser?.userAvatar" />
          <span class="user-name">{{ loginUserStore.loginUser?.userName ?? '无名' }}</span>
          <DownOutlined class="user-dropdown-icon" />
        </div>
        <template #overlay>
          <a-menu :items="userMenuItems" @click="handleUserMenuClick" />
        </template>
      </a-dropdown>
      <a-button v-else type="primary" @click="goLogin">登录</a-button>
    </div>
  </header>
</template>

<style scoped>
.global-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  min-height: 64px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.global-header-left {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.global-header-brand {
  display: flex;
  align-items: center;
  margin-right: 24px;
  text-decoration: none;
  color: rgba(0, 0, 0, 0.88);
  flex-shrink: 0;
}

.global-header-logo {
  width: 32px;
  height: 32px;
  margin-right: 8px;
  object-fit: contain;
}

.global-header-title {
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
}

.global-header-menu {
  flex: 1;
  min-width: 0;
  border-bottom: none;
  line-height: 62px;
}

.global-header-menu :deep(.ant-menu-item) {
  height: 64px;
  line-height: 64px;
}

.global-header-right {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-info-trigger {
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.2s;
}
.user-info-trigger:hover {
  background: rgba(0, 0, 0, 0.04);
}

.user-dropdown-icon {
  margin-left: 4px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}

.user-avatar {
  flex-shrink: 0;
}

.user-name {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.88);
  white-space: nowrap;
}

@media (max-width: 768px) {
  .global-header {
    padding: 0 16px;
    flex-wrap: wrap;
    min-height: 56px;
  }

  .global-header-left {
    width: 100%;
    order: 1;
  }

  .global-header-brand {
    margin-right: 12px;
  }

  .global-header-title {
    font-size: 16px;
  }

  .global-header-menu {
    flex: 1;
    min-width: 0;
  }

  .global-header-menu :deep(.ant-menu-item) {
    height: 48px;
    line-height: 48px;
    padding: 0 12px;
    font-size: 14px;
  }

  .global-header-right {
    position: absolute;
    top: 50%;
    right: 16px;
    transform: translateY(-50%);
  }
}
</style>
