// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxtjs/i18n',
    'nuxt-llms',
    'nuxt-studio',
    '@nuxt/ui',
    '@nuxt/icon/module',
    '@nuxt/image',
    'nuxt-webhook-validators',
    '@nuxt/hints'
  ],
  devtools: {
    enabled: false,
  },
  i18n: {
    defaultLocale: 'pt-BR',
    locales: [
      { code: 'pt-BR', name: 'Português (Brasil)', language: 'pt-BR', file: 'pt-BR.json' },
      { code: 'en', name: 'English', language: 'en-US', file: 'en.json' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root',
    },
    strategy: 'prefix_except_default',
  },
  compatibilityDate: '2026-12-17',
  routeRules: {
    '/': { prerender: true },
  },
  content: {
    database: {
      type: 'sqlite',
      filename: '/tmp/contents.sqlite',
    }
  },
  studio: {
    repository: {
      provider: 'github', // 'github' or 'gitlab', default: 'github'
      owner: 'ambientelivre', // your GitHub/GitLab username or organization
      repo: 'ambiente-livre-labs-v2', // your repository name
      branch: 'development', // the branch to commit to (default: main)
    }
  },
  css: [
    '~/assets/css/app.css',
  ],
  runtimeConfig:{
    webhook: {
      github: {
        secretKey: import.meta.env.GITHUB_WEBHOOK_SECRET_KEY ,
        token: '',
      },
    },
    githubContent: {
      owner: 'ambientelivre',
      repository: 'ambiente-livre-labs-v2',
      branch: 'development',
    },
  },
  nitro: {
    compressPublicAssets: true,
  },
})
