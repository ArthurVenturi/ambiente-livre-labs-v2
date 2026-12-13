// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    'nuxt-studio',
    '@nuxt/ui',
    '@nuxt/fonts',
    '@nuxt/icon/module',
    '@nuxt/image',
    'nuxt-webhook-validators',
    '@nuxt/hints'
  ],
  devtools: {
    enabled: true,
    timeline: {
      enabled: true
    }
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
    route: '/_studio',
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
  vite: {
    optimizeDeps: {
      include: [
        '@vue/devtools-core',
      ]
    }
  }
})
