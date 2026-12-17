<script setup lang="ts">
import PdfViewer from './PdfViewer.vue'

const props = defineProps<{
  src: string
}>()

const page = defineModel<number>('page', { default: 1 })

const zoom = ref(100)
const railOpen = ref(true)
const pageCount = ref(0)
const loading = ref(true)
const pdfViewer = ref<InstanceType<typeof PdfViewer> | null>(null)
let thumbnailObserver: IntersectionObserver | undefined
const thumbnailPages = new Map<HTMLCanvasElement, number>()

const slides = computed(() => Array.from({ length: pageCount.value }, (_, i) => i + 1))

function go(n: number) {
  if (!pageCount.value) return
  page.value = Math.min(pageCount.value, Math.max(1, n))
}
function setZoom(n: number) {
  zoom.value = Math.min(200, Math.max(50, n))
}
function onPageInput(e: Event) {
  const n = Number((e.target as HTMLInputElement).value)
  if (Number.isFinite(n)) go(n)
  ;(e.target as HTMLInputElement).value = String(page.value)
}

function onDocumentLoaded(total: number) {
  pageCount.value = total
  loading.value = false
  if (page.value > total) page.value = total
}

function onDocumentFailed() {
  loading.value = false
}

function renderThumbnail(canvas: HTMLCanvasElement, slide: number) {
  void pdfViewer.value?.renderThumbnail(canvas, slide).catch((error: unknown) => {
    if (error instanceof Error && error.name === 'RenderingCancelledException') return
    console.error('Unable to render PDF slide thumbnail.', error)
  })
}

function setThumbnailCanvas(element: unknown, slide: number) {
  if (!(element instanceof HTMLCanvasElement) || !pageCount.value) return

  if (!thumbnailObserver) {
    thumbnailPages.set(element, slide)
    return
  }
  thumbnailPages.set(element, slide)
  thumbnailObserver.observe(element)
}

watch(() => props.src, () => {
  pageCount.value = 0
  loading.value = true
  thumbnailObserver?.disconnect()
  thumbnailPages.clear()
})

onMounted(() => {
  if ('IntersectionObserver' in window) {
    thumbnailObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const canvas = entry.target as HTMLCanvasElement
        const slide = thumbnailPages.get(canvas)
        if (slide === undefined) continue
        thumbnailPages.delete(canvas)
        thumbnailObserver?.unobserve(canvas)
        renderThumbnail(canvas, slide)
      }
    }, { rootMargin: '100px' })
    for (const canvas of thumbnailPages.keys()) thumbnailObserver.observe(canvas)
  } else {
    for (const [canvas, slide] of thumbnailPages) renderThumbnail(canvas, slide)
    thumbnailPages.clear()
  }
})

onBeforeUnmount(() => {
  thumbnailObserver?.disconnect()
  thumbnailPages.clear()
})

// Fits the slide to the stage height first, then scales with the zoom level
const slideStyle = computed(() => ({
  width: `calc(min(100%, (100dvh - 17rem) * 16 / 9) * ${zoom.value / 100})`,
}))
</script>

<template>
  <section
    tabindex="0"
    aria-label="Slide viewer"
    class="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-zinc-800 dark:bg-labs-navy"
    @keydown.left.prevent="go(page - 1)"
    @keydown.right.prevent="go(page + 1)"
  >
    <!-- Toolbar -->
    <div
      class="flex h-12 shrink-0 items-center gap-2 border-b border-zinc-200 px-2 dark:border-zinc-800 sm:px-3"
    >
      <UButton
        class="hidden md:inline-flex"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        :icon="railOpen ? 'lucide:panel-left-close' : 'lucide:panel-left-open'"
        aria-label="Toggle thumbnails"
        @click="railOpen = !railOpen"
      />

      <!-- Page navigation -->
      <div class="mx-auto flex items-center gap-1 md:mx-0">
        <UButton color="neutral" variant="ghost" size="sm" square icon="lucide:chevron-left"
          aria-label="Previous slide" :disabled="loading || page <= 1" @click="go(page - 1)" />
        <div class="flex items-center gap-1.5 text-sm tabular-nums text-zinc-500">
          <USkeleton v-if="loading" class="h-7 w-14" />
          <input
            v-else
            type="number"
            :value="page"
            :min="1"
            :max="pageCount"
            aria-label="Current slide"
            class="h-7 w-12 rounded-md border border-zinc-200 bg-transparent text-center text-sm text-zinc-900 [appearance:textfield] focus:border-sky-500 dark:border-zinc-700 dark:text-white [&::-webkit-inner-spin-button]:appearance-none"
            @change="onPageInput"
          >
          <span class="text-zinc-700 dark:text-zinc-300">/ {{ pageCount || '—' }}</span>
        </div>
        <UButton color="neutral" variant="ghost" size="sm" square icon="lucide:chevron-right"
          aria-label="Next slide" :disabled="loading || page >= pageCount" @click="go(page + 1)" />
      </div>

      <div class="hidden h-5 w-px bg-zinc-200 dark:bg-zinc-700 sm:block" />

      <!-- Zoom -->
      <div class="hidden items-center gap-1 sm:flex">
        <UButton color="neutral" variant="ghost" size="sm" square icon="lucide:minus"
          aria-label="Zoom out" :disabled="loading || zoom <= 50" @click="setZoom(zoom - 10)" />
        <button
          type="button"
          class="min-w-12 rounded-md px-1.5 py-1 text-center text-xs tabular-nums text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/10"
          :aria-label="`${zoom}%, reset zoom`"
          @click="setZoom(100)"
        >
          {{ zoom }}%
        </button>
        <UButton color="neutral" variant="ghost" size="sm" square icon="lucide:plus"
          aria-label="Zoom in" :disabled="loading || zoom >= 200" @click="setZoom(zoom + 10)" />
      </div>

      <div class="ms-auto flex items-center gap-1">
        <UButton color="neutral" variant="ghost" size="sm" square icon="lucide:download"
          :href="src"
          external
          download
          aria-label="Download PDF" />
      </div>
    </div>

    <div class="flex min-h-0 flex-1">
      <!-- Thumbnail rail (desktop) -->
      <aside
        v-show="railOpen"
        class="hidden w-44 shrink-0 overflow-y-auto border-e border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-black/20 md:block"
        aria-label="Slide thumbnails"
      >
        <ul class="flex flex-col gap-3">
          <template v-if="loading">
            <li v-for="n in 6" :key="n" class="flex flex-col items-center gap-1.5">
              <USkeleton class="aspect-video w-full rounded-md" />
              <USkeleton class="h-3 w-4" />
            </li>
          </template>

          <li v-for="n in slides" v-else :key="n">
            <button
              type="button"
              class="group flex w-full flex-col items-center gap-1.5 rounded-lg p-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-200/60 dark:hover:bg-white/5"
              :class="n === page && 'bg-zinc-200/60 dark:bg-white/10'"
              :aria-current="n === page ? 'true' : undefined"
              :aria-label="`Go to slide ${n}`"
              @click="go(n)"
            >
              <span
                class="relative block aspect-video w-full overflow-hidden rounded-md bg-white shadow-sm ring-1 ring-black/10 transition-shadow dark:bg-zinc-100"
                :class="n === page && 'ring-2 ring-sky-500'"
              >
                <canvas
                  :ref="element => setThumbnailCanvas(element, n)"
                  class="block h-auto w-full"
                  :aria-label="`Preview of slide ${n}`"
                />
              </span>
              <span :class="n === page && 'font-semibold text-sky-600'">{{ n }}</span>
            </button>
          </li>
        </ul>
      </aside>

      <!-- Stage -->
      <div class="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <div
          class="flex min-h-0 flex-1 overflow-auto bg-zinc-100 p-4 dark:bg-labs-midnight md:p-8"
          aria-live="polite"
        >
          <!-- Auto margins center the slide until it overflows the stage. -->
          <div class="m-auto shrink-0" :style="slideStyle">
            <article
              class="relative aspect-video w-full overflow-hidden rounded-lg bg-white shadow-xl ring-1 ring-black/5"
              :aria-label="`Slide ${page} of ${pageCount}`"
            >
              <PdfViewer
                ref="pdfViewer"
                :src="src"
                v-model:page="page"
                preview
                class="absolute inset-0"
                @loaded="onDocumentLoaded"
                @failed="onDocumentFailed"
              />
            </article>
          </div>
        </div>

        <!-- Side arrows on large slides (desktop) -->
        <template v-if="!loading && pageCount">
          <UButton
            class="absolute  inset-s-3 top-1/2 hidden -translate-y-1/2 rounded-full shadow-md lg:inline-flex"
            color="neutral" variant="outline" size="lg" square icon="lucide:chevron-left"
            aria-label="Previous slide" :disabled="page <= 1" @click="go(page - 1)"
          />
          <UButton
            class="absolute inset-e-3 top-1/2 hidden -translate-y-1/2 rounded-full shadow-md lg:inline-flex"
            color="neutral" variant="outline" size="lg" square icon="lucide:chevron-right"
            aria-label="Next slide" :disabled="page >= pageCount" @click="go(page + 1)"
          />
        </template>

        <!-- Thumbnail strip (mobile) -->
        <div class="shrink-0 overflow-x-auto border-t border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-black/20 md:hidden">
          <ul class="flex gap-2">
            <template v-if="loading">
              <li v-for="n in 6" :key="n" class="w-20 shrink-0"><USkeleton class="aspect-video w-full rounded-md" /></li>
            </template>
            <li v-for="n in slides" v-else :key="n" class="w-20 shrink-0">
              <button
                type="button"
                class="relative block aspect-video w-full overflow-hidden rounded-md bg-white ring-1 ring-black/10 dark:bg-zinc-100"
                :class="n === page && 'ring-2 ring-sky-500'"
                :aria-label="`Go to slide ${n}`"
                @click="go(n)"
              >
                <canvas
                  :ref="element => setThumbnailCanvas(element, n)"
                  class="block h-auto w-full"
                  :aria-label="`Preview of slide ${n}`"
                />
                <span class="absolute bottom-0.5 inset-e-1 text-[9px] font-medium text-zinc-500">{{ n }}</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>