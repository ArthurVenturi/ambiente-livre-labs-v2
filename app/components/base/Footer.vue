<script setup lang="ts">
import { en, pt } from '@nuxt/ui/locale'

const currentYear = new Date().getFullYear()
const { locale, setLocale, t } = useI18n()
const locales = [
  { ...pt, code: 'pt-BR', name: 'Português (Brasil)' },
  { ...en, code: 'en', name: 'English' },
]

const socials = [
  { label: 'X (Twitter)', icon: 'line-md:twitter-x', href: 'https://twitter.com/ambientelivre' },
  { label: 'Instagram', icon: 'line-md:instagram', href: 'https://www.instagram.com/ambientelivreopensoftware' },
  { label: 'Facebook', icon: 'line-md:facebook', href: 'https://www.facebook.com/ambientelivre' },
  { label: 'LinkedIn', icon: 'line-md:linkedin', href: 'https://www.linkedin.com/company/ambientelivre' },
  { label: 'YouTube', icon: 'line-md:youtube-filled', href: 'https://www.youtube.com/channel/UCkKoUCzTo8WMs6cI-DCTWYA' },
]
</script>

<template>
  <footer class="flex flex-col gap-6 px-6 py-5 text-zinc-900 transition-colors duration-300 sm:px-12 lg:px-24">
    <p
      class="text-5xl font-extrabold leading-none text-transparent sm:text-7xl lg:text-8xl"
      style="-webkit-text-stroke: 2px black;"
    >
      AMBIENTE LIVRE <span style="-webkit-text-stroke: 2px #078DEB;">LABS</span>
    </p>
    <p class="text-sm leading-6 text-zinc-600 dark:text-zinc-400 sm:text-base">
      {{ t('component.footerTagline') }}
    </p>

    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="grid gap-4">
        <p class="text-sm leading-5 text-zinc-600 dark:text-zinc-400">
          {{ t('component.copyright') }} {{ currentYear }} © Ambiente Livre Labs
        </p>
        <ULocaleSelect
          :model-value="locale"
          :locales="locales"
          :aria-label="t('component.language')"
          class="w-48 rounded-full"
          variant="soft"
          :leading="hidden"
          size="sm"
          :ui="{ leading: 'hidden' }"
          @update:model-value="setLocale($event)"
        />
      </div>

      <div class="flex flex-wrap items-center gap-4">
        <nav class="inline-flex items-center gap-4">
          <a
            v-for="social in socials"
            :key="social.icon"
            :href="social.href"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="social.label"
            class="rounded-full p-2 transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:text-labs-cyan not-dark:bg-zinc-200 dark:text-labs-off-white"
          >
            <Icon :name="social.icon" size="1.5rem" mode="svg" />
          </a>
        </nav>
      </div>
    </div>
  </footer>
</template>

