import { computed } from 'vue'
import { useLoginUserStore } from '@/stores/loginUser'
import { message } from 'ant-design-vue'
import router from '@/router'

// 是否为首次获取登录用户
let firstFetchLoginUser = true

/**
 * 是否有管理员权限（与路由守卫判断规则一致，供菜单等 UI 使用）
 */
export function canAccessAdmin(loginUser: API.LoginUserVO | undefined): boolean {
  return !!loginUser && loginUser.userRole === 'admin'
}

/**
 * 在组件中使用的响应式管理员权限（用于控制菜单、按钮显示）
 */
export function useCanAccessAdmin() {
  const loginUserStore = useLoginUserStore()
  return computed(() => canAccessAdmin(loginUserStore.loginUser))
}

/**
 * 全局权限校验
 */
router.beforeEach(async (to, from, next) => {
  const loginUserStore = useLoginUserStore()
  let loginUser = loginUserStore.loginUser
  // 确保页面刷新，首次加载时，能够等后端返回用户信息后再校验权限
  if (firstFetchLoginUser) {
    await loginUserStore.fetchLoginUser()
    loginUser = loginUserStore.loginUser
    firstFetchLoginUser = false
  }
  const toUrl = to.fullPath
  if (toUrl.startsWith('/admin')) {
    if (!canAccessAdmin(loginUser)) {
      message.error('没有权限')
      next(`/user/login?redirect=${to.fullPath}`)
      return
    }
  }
  next()
})
