// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: {
    head: {
      htmlAttrs: {
        lang: "en",
      },
    },
  },
  modules: [
    '@nuxt/content',
    'nuxt-studio',
    '@nuxt/ui',
    '@nuxt/icon/module',
    '@nuxt/image',
    'nuxt-webhook-validators',
    '@nuxt/hints'
  ],
  devtools: {
    enabled: true,
  },
  compatibilityDate: '2024-04-03',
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
        secretKey: import.meta.env.GITHUB_WEBHOOK_SECRET_KEY,
      }
    }
  },
  nitro: {
    compressPublicAssets: true,
  },
})
