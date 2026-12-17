<script setup lang="ts">
import Footer from '~/components/base/Footer.vue';
import Header from '~/components/base/Header.vue';

</script>

<template>
  <div class="flex min-h-screen flex-col">
    <UBanner id="beta" color="neutral" icon="line-md:alert-circle" title="The project in BETA status, expect changes and potential issues." close close-icon="line-md:close-circle"/>
    <Header />
    <main class="flex w-full flex-1 flex-col">
      <slot />
    </main>
    <Footer />
  </div>
</template>