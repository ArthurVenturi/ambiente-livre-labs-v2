<script setup lang="ts">
const route = useRoute()
const collection = useLocaleCollection('content')
const contentPath = computed(() => `/${Array.isArray(route.params.slug) ? route.params.slug.join('/') : route.params.slug}`)

const { data: page } = await useAsyncData(
  () => `page-${collection.value}-${contentPath.value}`,
  () => queryCollection(collection.value).path(contentPath.value).first(),
  { watch: [collection, contentPath] },
)

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

</script>

<template>
  <UPage>
    <ContentRenderer
      v-if="page"
      :value="page"
    />
  </UPage>
</template>
