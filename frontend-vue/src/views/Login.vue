<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <img src="/malta-flag.svg" alt="Malta Flag" class="flag-icon" />
        <h1>Malta Construction Scheduler</h1>
        <p>Professional Project Management & Building Standards Compliance</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="email" class="form-label">
            <Mail :size="18" />
            Email Address
          </label>
          <input
            id="email"
            v-model="credentials.email"
            type="email"
            class="form-input"
            placeholder="Enter your email"
            required
          />
        </div>

        <div class="form-group">
          <label for="password" class="form-label">
            <Lock :size="18" />
            Password
          </label>
          <div class="password-input">
            <input
              id="password"
              v-model="credentials.password"
              :type="showPassword ? 'text' : 'password'"
              class="form-input"
              placeholder="Enter your password"
              required
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="password-toggle"
            >
              <Eye v-if="showPassword" :size="18" />
              <EyeOff v-else :size="18" />
            </button>
          </div>
        </div>

        <div class="form-options">
          <label class="checkbox-label">
            <input
              v-model="rememberMe"
              type="checkbox"
              class="checkbox"
            />
            Remember me
          </label>
          <router-link to="/forgot-password" class="forgot-link">
            Forgot password?
          </router-link>
        </div>

        <button
          type="submit"
          class="login-button"
          :disabled="isLoading"
        >
          <Loader2 v-if="isLoading" :size="18" class="loading-spinner" />
          <LogIn v-else :size="18" />
          {{ isLoading ? 'Signing in...' : 'Sign In' }}
        </button>

        <div v-if="errorMessage" class="error-message">
          <AlertCircle :size="16" />
          {{ errorMessage }}
        </div>
      </form>

      <div class="login-footer">
        <div class="divider">
          <span>or</span>
        </div>
        
        <div class="demo-login">
          <p>Demo Access:</p>
          <button @click="loginAsDemo('project-manager')" class="demo-button">
            <HardHat :size="16" />
            Project Manager
          </button>
          <button @click="loginAsDemo('site-supervisor')" class="demo-button">
            <Shield :size="16" />
            Site Supervisor
          </button>
          <button @click="loginAsDemo('compliance-officer')" class="demo-button">
            <FileCheck :size="16" />
            Compliance Officer
          </button>
        </div>

        <div class="standards-info">
          <div class="standards-badge">
            <CheckCircle :size="14" />
            Malta Standard 260 Compliant
          </div>
          <div class="standards-badge">
            <Shield :size="14" />
            SSL/FFL Certified
          </div>
        </div>
      </div>
    </div>

    <div class="background-pattern"></div>
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/services/auth'
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  LogIn, 
  Loader2, 
  AlertCircle, 
  CheckCircle, 
  Shield, 
  FileCheck,
  HardHat
} from 'lucide-vue-next'

export default {
  name: 'Login',
  components: {
    Mail,
    Lock,
    Eye,
    EyeOff,
    LogIn,
    Loader2,
    AlertCircle,
    CheckCircle,
    Shield,
    FileCheck,
    HardHat
  },
  setup() {
    const router = useRouter()
    const { login } = useAuth()
    
    const credentials = reactive({
      email: '',
      password: ''
    })
    
    const showPassword = ref(false)
    const rememberMe = ref(false)
    const isLoading = ref(false)
    const errorMessage = ref('')

    const handleLogin = async () => {
      isLoading.value = true
      errorMessage.value = ''

      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500))
        
        // Mock authentication - in real app, this would call your Laravel backend
        if (credentials.email && credentials.password) {
          // Store user session
          const user = {
            id: 1,
            name: 'John Contractor',
            email: credentials.email,
            role: 'project-manager',
            company: 'Malta Construction Ltd',
            certifications: ['SSL', 'FFL', 'Standard 260']
          }
          
          const token = 'mock-jwt-token-' + Date.now()
          
          // Use auth service to login
          login(user, token)
          
          // Redirect to dashboard
          router.push('/dashboard')
        } else {
          throw new Error('Please fill in all fields')
        }
      } catch (error) {
        errorMessage.value = error.message || 'Login failed. Please try again.'
      } finally {
        isLoading.value = false
      }
    }

    const loginAsDemo = async (role) => {
      isLoading.value = true
      errorMessage.value = ''

      try {
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const demoUsers = {
          'project-manager': {
            id: 1,
            name: 'Mario Fenech',
            email: 'mario.fenech@maltaconstruction.mt',
            role: 'project-manager',
            company: 'Malta Construction Ltd',
            certifications: ['SSL', 'FFL', 'Standard 260']
          },
          'site-supervisor': {
            id: 2,
            name: 'Anna Borg',
            email: 'anna.borg@sitesafety.mt',
            role: 'site-supervisor',
            company: 'Malta Site Safety',
            certifications: ['SSL', 'Health & Safety']
          },
          'compliance-officer': {
            id: 3,
            name: 'David Mifsud',
            email: 'david.mifsud@buildingauthority.gov.mt',
            role: 'compliance-officer',
            company: 'Malta Building Authority',
            certifications: ['Standard 260', 'FFL', 'SSL']
          }
        }

        const user = demoUsers[role]
        const token = 'demo-token-' + role + '-' + Date.now()
        
        // Use auth service to login
        login(user, token)
        
        router.push('/dashboard')
      } catch (error) {
        errorMessage.value = 'Demo login failed. Please try again.'
      } finally {
        isLoading.value = false
      }
    }

    return {
      credentials,
      showPassword,
      rememberMe,
      isLoading,
      errorMessage,
      handleLogin,
      loginAsDemo
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  padding: 2rem;
}

.background-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(255, 119, 48, 0.3) 0%, transparent 50%),
    radial-gradient(circle at 40% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%);
  animation: float 20s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}

.login-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 2.5rem;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.flag-icon {
  width: 48px;
  height: 32px;
  margin-bottom: 1rem;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.login-header h1 {
  color: #1a202c;
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.login-header p {
  color: #718096;
  font-size: 0.9rem;
}

.login-form {
  margin-bottom: 2rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.form-input {
  width: 100%;
  padding: 0.875rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
  background: rgba(255, 255, 255, 0.8);
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
  background: rgba(255, 255, 255, 1);
}

.password-input {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 0.875rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: color 0.3s ease;
}

.password-toggle:hover {
  color: #374151;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #374151;
  cursor: pointer;
}

.checkbox {
  width: 1rem;
  height: 1rem;
  border-radius: 3px;
}

.forgot-link {
  color: #667eea;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
}

.forgot-link:hover {
  text-decoration: underline;
}

.login-button {
  width: 100%;
  padding: 0.875rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.login-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
}

.login-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #dc2626;
  background: rgba(220, 38, 38, 0.1);
  padding: 0.75rem;
  border-radius: 6px;
  font-size: 0.9rem;
  margin-top: 1rem;
}

.login-footer {
  border-top: 1px solid #e5e7eb;
  padding-top: 1.5rem;
}

.divider {
  text-align: center;
  position: relative;
  margin-bottom: 1.5rem;
}

.divider span {
  background: rgba(255, 255, 255, 0.95);
  color: #6b7280;
  padding: 0 1rem;
  font-size: 0.85rem;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: #e5e7eb;
}

.demo-login {
  text-align: center;
  margin-bottom: 1.5rem;
}

.demo-login p {
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 1rem;
}

.demo-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.75rem;
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
  border: 1px solid rgba(102, 126, 234, 0.3);
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 0.5rem;
}

.demo-button:hover {
  background: rgba(102, 126, 234, 0.2);
  border-color: rgba(102, 126, 234, 0.5);
}

.standards-info {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.standards-badge {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #059669;
  background: rgba(5, 150, 105, 0.1);
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  border: 1px solid rgba(5, 150, 105, 0.2);
}

@media (max-width: 640px) {
  .login-container {
    padding: 1rem;
  }
  
  .login-card {
    padding: 2rem;
  }
  
  .standards-info {
    flex-direction: column;
    align-items: center;
  }
}
</style>