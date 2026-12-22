<script setup lang="ts">
import type { Talk } from '~/types/talk'

const { t } = useI18n()
const localePath = useLocalePath()
const collection = useLocaleCollection('talks')
const { data: talkPages } = await useAsyncData(
  () => `talks-${collection.value}`,
  () => queryCollection(collection.value).all(),
  { watch: [collection] },
)

const talks = computed<Talk[]>(() => (talkPages.value ?? []).flatMap((page) => {
  if (!page.pdf) return []

  return [{
    slug: page.path.split('/').pop() ?? '',
    title: page.title,
    description: page.description,
    speaker: page.speaker ?? t('component.siteName'),
    category: page.category ?? t('talksPage.categoryFallback'),
    date: page.date,
    pdf: page.pdf,
    conference: {
      id: page.conference.name ?? 'conference',
      name: page.conference.name ?? t('component.conference'),
      initials: (page.conference.name ?? 'AL').slice(0, 2).toUpperCase(),
      logo: page.conference.logo ?? '',
      edition: page.conference.edition ?? '',
    },
  }]
}))

const selectedCategory = ref('all')
const sortBy = ref('date-desc')

const categories = computed(() => [...new Set(talks.value.map(talk => talk.category))].sort())
const categoryValue = (category: string) => category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const categoryItems = computed(() => [
  { label: t('component.allTalks'), value: 'all', icon: 'lucide:layout-grid' },
  ...categories.value.map(category => ({ label: category, value: categoryValue(category) })),
])

const sortItems = computed(() => [
  { label: t('component.latest'), value: 'date-desc', icon: 'lucide:calendar-arrow-down' },
  { label: t('component.oldest'), value: 'date-asc', icon: 'lucide:calendar-arrow-up' },
  { label: t('component.conference'), value: 'conference', icon: 'lucide:mic' },
  { label: t('component.title'), value: 'title', icon: 'lucide:arrow-down-a-z' },
])

const visibleTalks = computed(() => {
  const list = talks.value.filter(talk => selectedCategory.value === 'all' || categoryValue(talk.category) === selectedCategory.value)

  return [...list].sort((a, b) => {
    if (sortBy.value === 'date-asc') return (a.date ?? a.conference.edition).localeCompare(b.date ?? b.conference.edition)
    if (sortBy.value === 'conference') return a.conference.name.localeCompare(b.conference.name)
    if (sortBy.value === 'title') return a.title.localeCompare(b.title)
    return (b.date ?? b.conference.edition).localeCompare(a.date ?? a.conference.edition)
  })
})

const sortMenuItems = computed(() => [sortItems.value.map(item => ({
  ...item,
  type: 'checkbox' as const,
  checked: sortBy.value === item.value,
  onUpdateChecked: () => sortBy.value = item.value,
}))])

useSeoMeta({
  title: () => t('seo.talksTitle'),
  description: () => t('seo.talksDescription'),
})
</script>

<template>
  <main class="w-full pb-20">
    <div class="mx-auto w-[min(1320px,calc(100%-2rem))] md:w-[min(1320px,calc(100%-4rem))]">
      <section class="pt-6 md:pt-10">
        <h1 class="max-w-3xl text-4xl font-semibold tracking-[-0.07em] text-zinc-900 dark:text-white md:text-5xl">
          {{ t('talksPage.headingPrefix') }}
          <span class="text-sky-600">{{ t('talksPage.headingEmphasis') }}</span>
        </h1>
      </section>

      <div class="mt-8 flex flex-wrap items-center justify-between gap-3">
        <UTabs
          v-model="selectedCategory"
          :items="categoryItems"
          :content="false"
          color="neutral"
          variant="link"
          :ui="{ list: 'w-max' }"
        />

        <UDropdownMenu :content="{ align: 'end' }" :items="sortMenuItems">
          <UButton
            color="neutral"
            variant="ghost"
            size="sm"
            trailing-icon="line-md:chevron-down"
            class="min-w-44 justify-between rounded-full bg-white text-zinc-500 dark:bg-labs-navy dark:text-zinc-400"
          >
            <span class="flex items-center gap-2">
              <Icon name="line-md:filter" />
              {{ t('component.sortBy') }}
              <strong class="text-zinc-900 dark:text-white">
                {{ sortItems.find(item => item.value === sortBy)?.label }}
              </strong>
            </span>
          </UButton>
        </UDropdownMenu>
      </div>

      <div v-if="visibleTalks.length" class="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-live="polite">
        <article
          v-for="talk in visibleTalks"
          :key="talk.slug"
          class="group rounded-xl"
        >
          <div class="relative aspect-video overflow-hidden rounded-xl bg-zinc-100 ring-1 ring-black/10 dark:bg-zinc-900 dark:ring-white/10">
            <TalksPdfViewer :src="talk.pdf" preview lazy class="pointer-events-none absolute inset-0" />
            <NuxtLink
              :to="localePath(`/talks/${talk.slug}`)"
              :aria-label="t('talksPage.openTalk', { title: talk.title })"
              class="absolute inset-0 z-10 rounded-xl "
            />
          </div>

          <NuxtLink :to="localePath(`/talks/${talk.slug}`)" class="mt-3 flex gap-3 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">
            <UAvatar
              :text="talk.conference.initials"
              :src="talk.conference.logo"
              :alt="talk.category"
              loading="lazy"
              size="md"
              class="shrink-0 bg-sky-50 font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300"
            />
            <div class="min-w-0">
              <h2 class="line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 dark:text-white">
                {{ talk.title }}
              </h2>
              <p class="mt-1 truncate text-xs text-zinc-600 dark:text-zinc-400">
                {{ talk.speaker }} · {{ talk.conference.name }} {{ talk.conference.edition }}
              </p>
              <p class="text-xs text-zinc-600 dark:text-zinc-400">{{ talk.category }}</p>
            </div>
          </NuxtLink>
        </article>
      </div>

      <div v-else class="mt-10 rounded-2xl border border-dashed border-zinc-300 px-6 py-14 text-center dark:border-zinc-700">
        <Icon name="lucide:file-text" class="mx-auto size-8 text-zinc-400" />
        <p class="mt-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">{{ t('component.noTalks') }}</p>
        <p class="mt-1 text-sm text-zinc-500">{{ t('component.noTalksDescription') }}</p>
      </div>
    </div>
  </main>
</template>
