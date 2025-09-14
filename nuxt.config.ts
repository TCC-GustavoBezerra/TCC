import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  app: {
    head: {
      title: 'My Notes App',
      htmlAttrs: { lang: 'pt-BR' },
      meta: [
        { name: 'description', content: 'My Notes App é uma aplicação web moderna construída com Nuxt 4, Vue 3, TypeScript e Tailwind CSS. Com um editor de blocos avançado baseado em TipTap e uma busca full-text poderosa utilizando MongoDB, você pode criar, organizar e encontrar suas notas com facilidade e rapidez.' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'author', content: 'Seu Nome' },
        { name: 'keywords', content: 'notas, organização, produtividade, nuxt, vue, tailwindcss, mongodb' },
        { name: 'theme-color', content: '#ffffff' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@pinia/nuxt',
    '@nuxt/ui',
  ],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
  runtimeConfig: {
    mongodbUriProd: process.env.MONGODB_URI_PROD,
    mongodbUriDev: process.env.MONGODB_URI_DEV,
    jwtSecret: process.env.JWT_SECRET,
    public: {
      //variáveis públicas para o frontend
    },
  }
})
