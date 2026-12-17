<script setup lang="ts">
import type { ContentTocLink } from '@nuxt/ui'

interface ContentPage {
  body?: {
    toc?: {
      links?: ContentTocLink[]
    }
  }
}

const props = defineProps<{
  page?: ContentPage
  title?: string
}>()

const links = computed(() => props.page?.body?.toc?.links ?? [])
</script>

<template>
  <UContentToc
    v-if="links.length"
    :title="title"
    :links="links"
    highlight
    highlight-color="primary"
    highlight-variant="circuit"
  />
</template>