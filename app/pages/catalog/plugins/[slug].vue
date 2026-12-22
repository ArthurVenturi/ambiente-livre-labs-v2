<script setup lang="ts">
import AvatarGroup from '~/components/element/AvatarGroup.vue'

const route = useRoute()
const slug = route.params.slug as string
const { locale, t } = useI18n()
const collection = useLocaleCollection('content')

const { data: plugin } = await useAsyncData(
  () => `plugin-${collection.value}-${slug}`,
  () => queryCollection(collection.value).path(`/plugins/${slug}`).first(),
  { watch: [collection] },
)

if (!plugin.value) {
  throw createError({ statusCode: 404, statusMessage: 'Plugin not found', fatal: true })
}

const pluginData = computed(() => plugin.value!)
const typeLabel = computed(() => t(`pluginTypes.${pluginData.value.type.toLowerCase()}`))
const logoFailed = ref(false)

useSeoMeta({
  title: () => t('seo.itemTitle', { title: pluginData.value.title }),
  description: () => pluginData.value.description,
})
</script>

<template>
  <main v-if="pluginData" class="w-full">
    <div class="mx-auto w-[min(1000px,calc(100%-2rem))] pb-16 pt-6">
      <UBreadcrumb :items="[{ label: t('component.catalog'), to: useLocalePath()('/catalog') }, { label: pluginData.title }]" class="mb-8" />
      <div class="flex flex-col gap-6 pb-10 dark:border-zinc-800 md:flex-row md:items-start md:justify-between">
        <div class="flex items-start gap-4">
          <div class="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-indigo-100 text-lg font-bold text-indigo-600 dark:border-indigo-900 dark:bg-indigo-950">
            <NuxtImg v-if="pluginData.logo && !logoFailed" :src="pluginData.logo" :alt="`${pluginData.title} logo`"
              class="size-10 object-contain" @error="logoFailed = true"/>
            <span v-else>{{ pluginData.title.slice(0, 2) }}</span>
          </div>
          <div class="grid grid-rows-3">
            <div class="inline-flex items-center text-xs py-1 gap-1">
              <Icon name="material-symbols:extension-outline" mode="svg" size="16" class="shrink-0 text-zinc-400" />
              <Icon v-if="pluginData.type?.toLowerCase() === 'integration'" name="line-md:arrows-horizontal-alt"
                mode="svg" size="16" class="shrink-0 text-zinc-400" />
              <span class="p-1">{{ typeLabel }}</span>
              <!-- <Icon v-if="pluginData.openSource" name="boxicons:community" mode="svg" size="16"
                class="shrink-0 text-zinc-400" />
              <Icon v-else name="line-md:security-twotone" mode="svg" size="16" class="shrink-0 text-zinc-400" />
              <span class="p-1">{{ pluginData.openSource ? 'Community' : 'Enterprise' }}</span> -->
              <!-- <template v-if="pluginData.verified">
                <Icon name="line-md:confirm-circle" mode="svg" size="16" class="shrink-0 text-zinc-400" />
                <span class="p-1">Verified</span>
              </template> -->
            </div>
            <h1 class="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-white">
              {{ pluginData.title }}
            </h1>
            <div class="inline-flex items-center text-xs py-1.5 gap-1">
              <Icon name="line-md:star-alt-twotone-right-half" mode="svg" size="1.2rem"
                class="shrink-0 text-zinc-400" />
              <span class="p-0.5">{{ pluginData.github.stars }} {{ t('component.stars') }}</span>
              <span class="inline-block size-1 rounded-full bg-zinc-400 mx-1" />
              <Icon name="boxicons:price-tag-alt" mode="svg" size="16" class="shrink-0 text-zinc-400" />
              <span class="p-0.5">{{ pluginData.github.release?.tag }}</span>
              <span class="p-1">|</span>
              <ULink to="#" class="hover:-translate-y-1 hover:scale-110 transition-all duration-300">
                <UTooltip :text="pluginData.github.contributors?.[0]?.login" placement="top">
                  <UAvatar :src="pluginData.github.contributors?.[0]?.avatarUrl" size="sm" loading="lazy"
                    :alt="pluginData.github.contributors?.[0]?.login" />
                </UTooltip>
              </ULink>
            </div>
          </div>
        </div>

        <UButton color="neutral" :href="pluginData.github.downloadUrl" target="_blank" rel="noopener noreferrer"
          variant="outline" class="self-center mr-[8%]">
          <Icon name="line-md:download" mode="svg" />
          {{ t('component.getPlugin') }}
        </UButton>
      </div>

      <div class="grid grid-cols-[minmax(0,1fr)_16rem] gap-8">
        <ContentRenderer :value="plugin!" class="w-full" />

        <!-- Sidebar -->
        <aside class="sticky top-(--ui-header-height) flex flex-col gap-2 self-start overflow-x-clip">
          <ContentTable :page="plugin!" />

          <USeparator class="py-4 w-full" :avatar="{ src: pluginData.logo, loading: 'lazy' }" />

          <div class="px-4 py-2">
            <div class="grid grid-rows-3 gap-2">
              <h2>{{ t('component.details') }}</h2>
              <ULink to="#" target="_blank"
                class="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
                <Icon name="material-symbols:bigtop-updates" mode="svg" size="1.2rem" />
                <span>
                  {{ t('component.updated') }}
                  <NuxtTime v-if="pluginData.github?.updatedAt" :datetime="pluginData.github.updatedAt" relative
                    :title="new Date(pluginData.github.updatedAt).toLocaleDateString(locale, { dateStyle: 'long' })" />
                  <template v-else>—</template>
                </span>
              </ULink>

              <ULink to="#" target="_blank"
                class="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
                <Icon name="griddy-icons:code-package" mode="svg" size="1.2rem" />
                <span>
                  {{ t('component.created') }}
                  <NuxtTime v-if="pluginData.github?.createdAt" :datetime="pluginData.github.createdAt" relative
                    :title="new Date(pluginData.github.createdAt).toLocaleDateString(locale, { dateStyle: 'long' })" />
                  <template v-else>—</template>
                </span>
              </ULink>
            </div>
          </div>
          <div v-if="pluginData.github?.contributors?.length" class="flex flex-col gap-2 px-4 py-2">
            <h2>
              {{ t('component.contributors') }}
              <span class="not-dark:bg-zinc-200 p-1 rounded-full text-sm">
                {{ pluginData.github.contributorCount }}
              </span>
            </h2>
            <AvatarGroup :contributors="pluginData.github.contributors" :max="10" />
          </div>
        </aside>
      </div>
    </div>
  </main>
</template>