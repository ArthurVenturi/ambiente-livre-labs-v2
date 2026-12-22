<script setup lang="ts">
const localePath = useLocalePath()
await navigateTo(localePath('/catalog'), { redirectCode: 302 })
</script>

<template>
  <span class="sr-only">{{ $t('component.redirecting') }}</span>
</template>
