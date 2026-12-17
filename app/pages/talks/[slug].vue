<script setup lang="ts">
const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data: talk } = await useAsyncData(
  () => `talk-${slug.value}`,
  () => queryCollection('talks').path(`/talks/${slug.value}`).first(),
  { watch: [slug] },
)

if (!talk.value?.pdf) {
  throw createError({ statusCode: 404, statusMessage: 'Talk not found' })
}

useSeoMeta({
  title: () => `${talk.value?.title ?? 'Talk'} | Ambiente Livre Labs`,
  description: () => talk.value?.description ?? 'Conference presentation from Ambiente Livre Labs.',
})

const pdfSrc = computed(() => talk.value?.pdf ?? '')
</script>

<template>
  <div class="h-[calc(100dvh-9rem)] min-h-0">
    <TalksSlideViewer :src="pdfSrc" />
  </div>
</template>
