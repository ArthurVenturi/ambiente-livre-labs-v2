<script setup lang="ts">
const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { t } = useI18n()
const collection = useLocaleCollection('talks')

const { data: talk } = await useAsyncData(
  () => `talk-${collection.value}-${slug.value}`,
  () => queryCollection(collection.value).path(`/talks/${slug.value}`).first(),
  { watch: [slug, collection] },
)

if (!talk.value?.pdf) {
  throw createError({ statusCode: 404, statusMessage: 'Talk not found' })
}

useSeoMeta({
  title: () => t('seo.itemTitle', { title: talk.value?.title ?? t('seo.talkTitleFallback') }),
  description: () => talk.value?.description ?? t('seo.talkDescriptionFallback'),
})

const pdfSrc = computed(() => talk.value?.pdf ?? '')
</script>

<template>
  <div class="h-[calc(100dvh-9rem)] min-h-0">
    <TalksSlideViewer :src="pdfSrc" />
  </div>
</template>
