import { defineStore } from 'pinia'
import { encrypt, decrypt } from '../utils/secret'

const EXPIRE_MS = 30 * 60 * 1000 // 30分钟过期

export const useUserStore = defineStore('user', {
  state: () => ({
    token: '',
    userInfo: null,
    loginTime: 0,
    permissions: []
  }),

  getters: {
    isLogin: (state) => !!state.token,
    isAdmin: (state) => {
      return state.userInfo?.role === 'admin' || state.userInfo?.role === 'super'
    },
    displayName: (state) => {
      return state.userInfo?.name ?? '游客'
    }
  },

  actions: {
    // 模拟登录，和实验文档逻辑完全一致
    async login({ account, password }) {
      const mockUsers = {
        student: { id: 1, name: '张同学', role: 'user', phone: '138****1234' },
        teacher: { id: 2, name: '李老师', role: 'admin', phone: '139****5678' },
        root: { id: 3, name: '系统管理员', role: 'super', phone: '137****9012' }
      }
      const user = mockUsers[account]
      // 账号不存在 或 密码不是123456，返回失败
      if (!user || password !== '123456') {
        return { success: false, message: '账号或密码错误' }
      }
      // 登录成功，写入状态
      this.token = `mock-token-${user.id}-${Date.now()}`
      this.userInfo = { ...user }
      this.loginTime = Date.now()
      this.permissions = ['user:view', 'user:edit']
      return { success: true }
    },

    logout() {
      this.token = ''
      this.userInfo = null
      this.loginTime = 0
      this.permissions = []
    },

    updateInfo(partial) {
      if (this.userInfo) {
        this.userInfo = { ...this.userInfo, ...partial }
      }
    },

    hasPermission(code) {
      return this.permissions.includes(code)
    },

    checkExpired() {
      if (!this.token || !this.loginTime) return true
      if (!/^mock-token-\d+-\d+$/.test(this.token)) return true
      if (Date.now() - this.loginTime > EXPIRE_MS) {
        this.logout()
        return true
      }
      return false
    }
  },

  persist: {
    key: 'lab05-user',
    paths: ['token', 'userInfo', 'loginTime'],
    storage: localStorage,
    serializer: {
      serialize: (state) => {
        const plain = JSON.stringify(state)
        return encrypt(plain)
      },
      deserialize: (cipher) => {
        try {
          return JSON.parse(decrypt(cipher))
        } catch (e) {
          return { token: '', userInfo: null, loginTime: 0 }
        }
      }
    }
  }
})
