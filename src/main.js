import { createApp } from 'vue'
import App from './App.vue'
import { loadCatalog } from './services/catalog'
import './styles/base.css'

loadCatalog().then(() => createApp(App).mount('#app'))
