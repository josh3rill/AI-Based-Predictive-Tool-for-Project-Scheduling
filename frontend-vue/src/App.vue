<template>
  <div id="app">
    <!-- Header and Navigation - only show when authenticated -->
    <div v-if="isAuthenticated">
      <header class="header">
        <div class="container">
          <div class="header-content">
            <div class="brand">
              <h1>Malta Construction Project Scheduler</h1>
              <div class="subtitle">AI-Powered Scheduling with Seasonal Predictions & Building Standards Compliance</div>
            </div>
            <div class="user-info">
              <div class="user-details">
                <span class="user-name">{{ user?.name }}</span>
                <span class="user-role">{{ formatRole(user?.role) }}</span>
              </div>
              <button @click="logout" class="logout-btn">
                <LogOut :size="16" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>
      
      <nav class="nav">
        <div class="container">
          <ul>
            <li><router-link to="/dashboard">Project Dashboard</router-link></li>
            <li><router-link to="/projects">Project List</router-link></li>
            <li><router-link to="/predict">Duration Prediction</router-link></li>
            <li><router-link to="/risk">Risk Assessment</router-link></li>
            <li><router-link to="/optimize">Resource Optimizer</router-link></li>
            <li><router-link to="/upload">Train Models</router-link></li>
          </ul>
        </div>
      </nav>

      <main class="container">
        <router-view />
      </main>
    </div>

    <!-- Login view - full screen when not authenticated -->
    <div v-else>
      <router-view />
    </div>
  </div>
</template>

<script>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { LogOut } from 'lucide-vue-next'
import { useAuth } from '@/services/auth'

export default {
  name: 'App',
  components: {
    LogOut
  },
  setup() {
    const router = useRouter()
    const { user, isAuthenticated, formatRole, logout: authLogout, loadAuthState } = useAuth()

    const logout = () => {
      authLogout()
      router.push('/login')
    }

    onMounted(() => {
      loadAuthState()
      
      // Watch for storage changes (login from another tab)
      window.addEventListener('storage', (e) => {
        if (e.key === 'user' || e.key === 'token') {
          loadAuthState()
        }
      })

      // Listen for custom login events
      window.addEventListener('userLoggedIn', () => {
        loadAuthState()
      })

      // Also watch for router navigation to update auth state
      router.afterEach(() => {
        // Small delay to ensure localStorage has been updated after login
        setTimeout(loadAuthState, 100)
      })
    })

    return {
      user,
      isAuthenticated,
      formatRole,
      logout
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f8fafc;
  color: #2d3748;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem 0;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.brand h1 {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.subtitle {
  font-size: 0.9rem;
  opacity: 0.9;
  font-weight: 300;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.user-details {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.user-name {
  font-size: 0.95rem;
  font-weight: 600;
}

.user-role {
  font-size: 0.8rem;
  opacity: 0.8;
  font-weight: 400;
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
}

.nav {
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.nav ul {
  list-style: none;
  display: flex;
  gap: 2rem;
  padding: 1rem 0;
}

.nav a {
  text-decoration: none;
  color: #4a5568;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.nav a:hover {
  color: #667eea;
  background: rgba(102, 126, 234, 0.1);
  border-color: rgba(102, 126, 234, 0.2);
}

.nav a.router-link-active {
  color: white;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
}

main {
  padding: 2rem 0;
  min-height: calc(100vh - 200px);
}

/* Responsive Design */
@media (max-width: 768px) {
  .container {
    padding: 0 1rem;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .user-info {
    width: 100%;
    justify-content: center;
  }
  
  .brand h1 {
    font-size: 1.5rem;
  }
  
  .nav ul {
    flex-wrap: wrap;
    gap: 1rem;
    justify-content: center;
  }
  
  .nav a {
    padding: 0.4rem 0.8rem;
    font-size: 0.9rem;
  }
}

@media (max-width: 480px) {
  .header {
    padding: 1rem 0;
  }
  
  .brand h1 {
    font-size: 1.3rem;
  }
  
  .subtitle {
    font-size: 0.8rem;
  }
  
  .nav ul {
    flex-direction: column;
    gap: 0.5rem;
    text-align: center;
  }
  
  .nav a {
    display: block;
    width: 100%;
  }
}
</style>