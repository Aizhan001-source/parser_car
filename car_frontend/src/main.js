import { createApp } from 'vue'
import App from './App.vue'
import { VueYandexMaps } from 'vue-yandex-maps'

const app = createApp(App)

const settings = {
  apiKey: '75124d53-a185-48f9-8cda-0fa35941a930', 
  lang: 'ru_RU',
  version: '2.1'
}

app.use(VueYandexMaps, settings)
app.mount('#app')
