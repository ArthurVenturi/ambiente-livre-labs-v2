<script setup lang="ts">
import { pluginItems, talkItems } from '~/types/hero'

// Hovering (or focusing inside) the hero eases both carousels to a stop.
const engaged = ref(false)
</script>

<template>
  <section
    class="relative isolate flex min-h-[calc(100svh-var(--ui-header-height))] items-center justify-center overflow-hidden"
    @mouseenter="engaged = true"
    @mouseleave="engaged = false"
    @focusin="engaged = true"
    @focusout="engaged = false"
  >
    <!-- Background: two carousels, opposite directions, no controls -->
    <div class="pointer-events-none absolute inset-0 -z-10">
      <LandingHeroMarquee
        class="absolute inset-x-0 top-[14%] md:top-[22%]"
        :items="pluginItems"
        direction="left"
        :duration="70"
        :slow="engaged"
      />
      <LandingHeroMarquee
        class="absolute inset-x-0 bottom-[14%] md:bottom-[22%]"
        :items="talkItems"
        direction="right"
        :duration="80"
        :slow="engaged"
      />
      <!-- soft spotlight so the text stays readable over the cards -->
      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--ui-bg)_25%,transparent_70%)]"
      />
    </div>

    <!-- Foreground -->
    <UContainer class="relative py-24 text-center">
      <h1 class="text-5xl leading-tight font-bold tracking-tight text-balance text-highlighted sm:text-6xl lg:text-7xl">
        The all-in-one <br>
        <span class="sedgwick-ave-display-regular font-bold text-labs-blue">open source</span> playground
      </h1>

      <!-- reserved space for the tagline -->
      <p class="mx-auto mt-6 min-h-16 max-w-2xl text-lg text-balance text-muted sm:text-xl">
        <span>Powering organizations. From open solutions for document management, for process automation, to AI-driven insight.</span>
      </p>

      <div class="mt-10 flex justify-center">
        <LandingHeroToggle />
      </div>
    </UContainer>
  </section>
</template>
