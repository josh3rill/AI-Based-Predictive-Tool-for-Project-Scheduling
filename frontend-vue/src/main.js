import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { useAuth } from './services/auth'
import './assets/css/main.css'

// Initialize authentication state on app start
const { loadAuthState } = useAuth()
loadAuthState()

createApp(App).use(router).mount('#app')