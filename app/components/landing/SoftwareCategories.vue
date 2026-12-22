<script setup lang="ts">
interface SoftwareLogo {
  name: string
  logo: string
}

const { t } = useI18n()
const collection = useLocaleCollection('content')
const localePath = useLocalePath()
const { data: plugins } = await useAsyncData(
  () => `landing-software-categories-${collection.value}`,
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
        logos.set(key, { name, logo: plugin.logo })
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
      logos: Array.from(
        { length: Math.max(8, logos.length) },
        (_, index) => logos[index % logos.length],
      ),
    }
  })
})
</script>

<template>
  <UPageSection
    :title="t('landing.softwareHeading')"
    :description="t('landing.softwareDescription')"
  >
    <div class="flex w-full min-w-0 flex-col">
      <div v-if="marqueeRows.length" class="w-full min-w-0 space-y-3 py-8 lg:py-12 md:py-8 sm:py-4">
        <div
          v-for="(row, rowIndex) in marqueeRows"
          :key="rowIndex"
          class="relative w-full min-w-0 overflow-hidden [-webkit-mask-image:linear-gradient(90deg,transparent_0%,#000_20%,#000_80%,transparent_100%)] mask-[linear-gradient(90deg,transparent_0%,#000_20%,#000_80%,transparent_100%)]"
        >
          <UMarquee
            pause-on-hover
            :overlay="false"
            :reverse="rowIndex === 1"
            :style="{ '--duration': `${32 + rowIndex * 6}s` }"
            class="w-full min-w-0 py-1"
            aria-hidden="true"
            :ui="{
              root:'[--gap:--spacing(12)]',
            }"
          >
            <div
              v-for="(software, index) in row.logos"
              :key="`${rowIndex}-${index}-${software.name}`"
              class="group/logo relative mx-1.5 flex min-h-20 lg:min-h-25 min-w-36 items-center justify-center rounded-2xl cursor-pointer bg-gray-100 px-5 transition duration-300 hover:bg-labs-cyan/20 motion-reduce:transition-none"
            >
              <NuxtImg
                :src="software.logo"
                :alt="software.name"
                :title="software.name"
                width="48"
                height="48"
                loading="lazy"
                class="h-10 w-auto max-w-32 object-contain grayscale opacity-60 transition duration-300 group-hover/logo:scale-105 group-hover/logo:grayscale-0 group-hover/logo:opacity-100 motion-reduce:transition-none"
              />
            </div>
          </UMarquee>
        </div>

        <ul class="sr-only" :aria-label="t('landing.softwareListLabel')">
          <li v-for="software in uniqueSoftware" :key="software">{{ software }}</li>
        </ul>
      </div>
    </div>

  </UPageSection>
</template>
