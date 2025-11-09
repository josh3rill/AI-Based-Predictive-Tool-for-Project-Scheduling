import { ref, computed } from 'vue'

// Global authentication state
const user = ref(null)
const token = ref(null)

export const useAuth = () => {
  const isAuthenticated = computed(() => !!(user.value && token.value))

  const loadAuthState = () => {
    const userData = localStorage.getItem('user')
    const authToken = localStorage.getItem('token')
    
    if (userData && authToken) {
      user.value = JSON.parse(userData)
      token.value = authToken
    } else {
      user.value = null
      token.value = null
    }
  }

  const login = (userData, authToken) => {
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('token', authToken)
    user.value = userData
    token.value = authToken
  }

  const logout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    user.value = null
    token.value = null
  }

  const formatRole = (role) => {
    if (!role) return ''
    return role.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  return {
    user: user,
    token: token,
    isAuthenticated,
    loadAuthState,
    login,
    logout,
    formatRole
  }
}