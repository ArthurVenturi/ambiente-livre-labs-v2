<script setup lang="ts">
interface SoftwareLogo {
  name: string
  logo: string
}

const { t } = useI18n()
const localePath = useLocalePath()
const collection = useLocaleCollection('content')
const { data: plugins } = await useAsyncData(
  () => `landing-software-marquee-${collection.value}`,
  () => queryCollection(collection.value)
    .select('software', 'logo')
    .all(),
  { watch: [collection] },
)

const uniqueSoftware = computed(() => [
  ...new Set((plugins.value ?? []).flatMap(plugin => plugin.software ?? [])),
])

const softwareLogos = computed<SoftwareLogo[]>(() => {
  const logos = new Map<string, SoftwareLogo>()

  for (const plugin of plugins.value ?? []) {
    for (const softwareName of plugin.software ?? []) {
      const name = softwareName.trim()
      const key = name.toLocaleLowerCase()

      if (key && plugin.logo && !logos.has(key)) {
        logos.set(key, {
          name,
          logo: plugin.logo,
        })
      }
    }
  }

  return [...logos.values()]
})

const marqueeRows = computed(() => {
  const rowCount = softwareLogos.value.length ? 3 : 0

  return Array.from({ length: rowCount }, (_, rowIndex) => {
    const rowLogos = softwareLogos.value.filter((_, index) => index % rowCount === rowIndex)
    const logos = rowLogos.length
      ? rowLogos
      : [softwareLogos.value[rowIndex % softwareLogos.value.length]]

    return {
      direction: rowIndex % 2 === 0 ? 'forward' : 'reverse',
      logos: Array.from(
        { length: Math.max(8, logos.length) },
        (_, index) => logos[index % logos.length],
      ),
    }
  })
})

</script>

<template>
  <section class="relative isolate overflow-hidden" aria-labelledby="software-categories-heading">
    <div class="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div class="absolute -left-40 -top-32 size-96 rounded-full bg-labs-blue/10 blur-3xl" />
      <div class="absolute -bottom-48 right-0 size-96 rounded-full bg-labs-cyan/10 blur-3xl" />
    </div>

    <UContainer class="relative flex flex-col items-center">
      <header class="flex max-w-3xl flex-col items-center gap-3 text-center">
        <h1
          id="software-categories-heading"
          class="text-4xl leading-[1.05] font-semibold tracking-[-0.045em] text-highlighted sm:text-5xl lg:text-6xl"
        >
          {{ t('landing.softwareHeadingPrefix') }}
          <span class="bg-gradient-to-r from-labs-blue to-labs-cyan bg-clip-text text-transparent">
            {{ t('landing.softwareName') }}
          </span>
        </h1>
        <p class="max-w-2xl text-base leading-7 text-muted sm:text-lg">
          {{ t('landing.softwareDescription') }}
        </p>
      </header>

      <div v-if="marqueeRows.length" class="mt-8 w-full space-y-3">
        <div
          v-for="(row, rowIndex) in marqueeRows"
          :key="rowIndex"
          class="group w-full overflow-hidden py-1 [-webkit-mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)] [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]"
        >
          <div
            class="animate-software-marquee flex w-max shrink-0 group-hover:[animation-play-state:paused] motion-reduce:animate-none"
            :style="{
              animationDuration: `${88 + rowIndex * 12}s`,
              animationDirection: row.direction === 'reverse' ? 'reverse' : 'normal',
            }"
            aria-hidden="true"
          >
            <div
              v-for="group in 2"
              :key="group"
              class="flex w-max min-w-[100vw] shrink-0 justify-between pr-3"
            >
              <div
                v-for="(software, index) in row.logos"
                :key="`${group}-${index}-${software.name}`"
                class="group/logo mx-1.5 flex min-h-24 flex-[1_0_10rem] items-center justify-center rounded-2xl border border-default bg-default/80 px-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-labs-cyan/40 hover:bg-labs-cyan/10 hover:shadow-md motion-reduce:transition-none"
              >
                <NuxtImg
                  :src="software.logo"
                  :alt="software.name"
                  :title="software.name"
                  width="48"
                  height="48"
                  loading="lazy"
                  class="h-10 w-auto max-w-32 object-contain transition-transform duration-300 group-hover/logo:scale-105 motion-reduce:transition-none"
                />
              </div>
            </div>
          </div>
        </div>

        <ul class="sr-only" :aria-label="t('landing.softwareListLabel')">
          <li v-for="software in uniqueSoftware" :key="software">{{ software }}</li>
        </ul>
      </div>

      <UAlert
        v-else-if="uniqueSoftware.length"
        class="mt-8 w-full"
        color="neutral"
        variant="subtle"
        :title="t('landing.softwareLogosSoonTitle')"
        :description="t('landing.softwareLogosSoonDescription')"
      />

      <UButton
        :to="localePath('/catalog')"
        class="mx-auto mt-10 min-h-14 rounded-full bg-gradient-to-r from-labs-blue to-labs-cyan px-8 py-4 text-base font-semibold text-white shadow-lg shadow-labs-blue/25 ring-1 ring-white/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-labs-cyan/30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-labs-cyan active:translate-y-0 motion-reduce:transition-none sm:min-h-16 sm:px-10 sm:text-lg"
        color="neutral"
        variant="solid"
        trailing-icon="i-lucide-arrow-up-right"
      >
        {{ t('landing.browsePlugins') }}
      </UButton>
    </UContainer>
  </section>
</template>
