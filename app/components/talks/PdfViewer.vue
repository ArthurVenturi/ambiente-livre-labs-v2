<script setup lang="ts">
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist'

const props = withDefaults(defineProps<{
  src: string
  preview?: boolean
  lazy?: boolean
}>(), {
  preview: false,
  lazy: false,
})
const emit = defineEmits<{
  loaded: [pageCount: number]
  failed: [message: string]
}>()

const container = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const currentPage = defineModel<number>('page', { default: 1 })
const pageCount = ref(0)
const loading = ref(true)
const errorMessage = ref('')

let documentTask: PDFDocumentLoadingTask | undefined
let pdfDocument: PDFDocumentProxy | undefined
let renderTask: RenderTask | undefined
let resizeObserver: ResizeObserver | undefined
let loadObserver: IntersectionObserver | undefined
const thumbnailRenderTasks = new Map<HTMLCanvasElement, RenderTask>()
let loadSequence = 0
let renderSequence = 0
let hasStartedLoading = false

async function renderPage() {
  if (!pdfDocument || !canvas.value || !container.value) return

  const sequence = ++renderSequence
  renderTask?.cancel()
  loading.value = true
  errorMessage.value = ''

  try {
    const page = await pdfDocument.getPage(currentPage.value)
    if (sequence !== renderSequence || !canvas.value || !container.value) return

    const canvasElement = canvas.value
    const context = canvasElement.getContext('2d')
    if (!context) throw new Error('The browser could not create a canvas context.')

    const pageViewport = page.getViewport({ scale: 1 })
    const availableWidth = Math.max(240, container.value.clientWidth - (props.preview ? 0 : 32))
    const displayScale = availableWidth / pageViewport.width
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    const viewport = page.getViewport({ scale: displayScale * pixelRatio })

    canvasElement.width = Math.ceil(viewport.width)
    canvasElement.height = Math.ceil(viewport.height)
    canvasElement.style.width = `${Math.ceil(viewport.width / pixelRatio)}px`
    canvasElement.style.height = `${Math.ceil(viewport.height / pixelRatio)}px`

    renderTask = page.render({ canvas: canvasElement, canvasContext: context, viewport })
    await renderTask.promise
    if (sequence === renderSequence) loading.value = false
  } catch (error) {
    if (error instanceof Error && error.name === 'RenderingCancelledException') return
    if (sequence === renderSequence) {
      errorMessage.value = error instanceof Error ? error.message : 'The requested slide could not be rendered.'
      loading.value = false
    }
  }
}

async function loadDocument() {
  const sequence = ++loadSequence
  renderTask?.cancel()
  for (const task of thumbnailRenderTasks.values()) task.cancel()
  thumbnailRenderTasks.clear()
  await documentTask?.destroy()
  documentTask = undefined
  pdfDocument = undefined
  pageCount.value = 0
  currentPage.value = 1
  errorMessage.value = ''
  loading.value = true

  try {
    const pdfjs = await import('pdfjs-dist')
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
    const task = pdfjs.getDocument({ url: props.src })
    documentTask = task
    const document = await task.promise
    if (sequence !== loadSequence) {
      await document.cleanup()
      return
    }

    pdfDocument = document
    pageCount.value = document.numPages
    emit('loaded', document.numPages)
    await renderPage()
  } catch (error) {
    if (sequence === loadSequence) {
      const message = error instanceof Error ? error.message : 'The PDF could not be loaded.'
      errorMessage.value = message
      emit('failed', message)
      loading.value = false
    }
  }
}

function startLoading() {
  hasStartedLoading = true
  void loadDocument()
}

async function renderThumbnail(canvasElement: HTMLCanvasElement, pageNumber: number) {
  if (!pdfDocument) return

  thumbnailRenderTasks.get(canvasElement)?.cancel()
  const page = await pdfDocument.getPage(pageNumber)
  const pageViewport = page.getViewport({ scale: 1 })
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
  const viewport = page.getViewport({ scale: (140 / pageViewport.width) * pixelRatio })
  const context = canvasElement.getContext('2d')
  if (!context) throw new Error('The browser could not create a canvas context.')

  canvasElement.width = Math.ceil(viewport.width)
  canvasElement.height = Math.ceil(viewport.height)

  const task = page.render({ canvas: canvasElement, canvasContext: context, viewport })
  thumbnailRenderTasks.set(canvasElement, task)
  try {
    await task.promise
  } finally {
    if (thumbnailRenderTasks.get(canvasElement) === task) {
      thumbnailRenderTasks.delete(canvasElement)
    }
  }
}

function changePage(amount: number) {
  currentPage.value = Math.min(pageCount.value, Math.max(1, currentPage.value + amount))
}

defineExpose({ renderThumbnail })

watch(currentPage, () => {
  void renderPage()
})

watch(() => props.src, () => {
  if (!props.lazy || hasStartedLoading) startLoading()
})

onMounted(() => {
  resizeObserver = new ResizeObserver(() => {
    if (pdfDocument) void renderPage()
  })
  if (container.value) resizeObserver.observe(container.value)

  if (props.lazy && container.value && 'IntersectionObserver' in window) {
    loadObserver = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        loadObserver?.disconnect()
        startLoading()
      }
    }, { rootMargin: '100px' })
    loadObserver.observe(container.value)
  } else {
    startLoading()
  }
})

onBeforeUnmount(() => {
  loadSequence++
  renderSequence++
  loadObserver?.disconnect()
  resizeObserver?.disconnect()
  renderTask?.cancel()
  for (const task of thumbnailRenderTasks.values()) task.cancel()
  void documentTask?.destroy()
})
</script>

<template>
  <div
    ref="container"
    class="w-full"
    :class="preview ? 'h-full' : 'overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950'"
  >
    <div v-if="!preview" class="flex items-center justify-between border-b border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
      <UButton
        color="neutral"
        variant="ghost"
        icon="lucide:chevron-left"
        aria-label="Previous slide"
        :disabled="loading || currentPage <= 1"
        @click="changePage(-1)"
      />
      <p class="text-sm tabular-nums text-zinc-600 dark:text-zinc-300" aria-live="polite">
        Page {{ currentPage }} of {{ pageCount || '—' }}
      </p>
      <UButton
        color="neutral"
        variant="ghost"
        icon="lucide:chevron-right"
        aria-label="Next slide"
        :disabled="loading || currentPage >= pageCount"
        @click="changePage(1)"
      />
    </div>

    <div
      class="relative flex min-h-32 items-center justify-center"
      :class="preview ? 'h-full' : 'max-h-[calc(100dvh-14rem)] min-h-[65vh] overflow-auto p-4 md:min-h-[calc(100vh-18rem)]'"
    >
      <p v-if="loading" class="absolute z-10 rounded-full bg-white/90 px-3 py-1.5 text-xs text-zinc-600 shadow dark:bg-zinc-900/90 dark:text-zinc-300">
        Loading slide…
      </p>
      <p v-else-if="errorMessage" role="alert" class="max-w-md px-4 text-center text-sm text-red-600 dark:text-red-400">
        Unable to display this PDF: {{ errorMessage }}
      </p>
      <canvas
        ref="canvas"
        :aria-label="`Page ${currentPage} of ${pageCount}`"
        class="mx-auto block max-w-full shadow-sm"
        :class="preview ? 'h-full object-contain' : 'h-auto'"
        v-show="!errorMessage"
      />
    </div>
  </div>
</template>
