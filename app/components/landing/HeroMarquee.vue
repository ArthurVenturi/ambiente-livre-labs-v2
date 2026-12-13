<script setup lang="ts">
export interface MarqueeItem {
  label: string
  icon: string
  caption?: string
}

const props = withDefaults(defineProps<{
  items: MarqueeItem[]
  /** Direction the row travels */
  direction?: 'left' | 'right'
  /** Seconds for one full loop */
  duration?: number
  /** When true the row eases down to a full stop (slow motion), and eases back up when false */
  slow?: boolean
}>(), {
  direction: 'left',
  duration: 60,
  slow: false
})

const track = ref<HTMLElement | null>(null)
let raf = 0
let rate = 1

function easeTo(target: number) {
  cancelAnimationFrame(raf)
  const step = () => {
    rate += (target - rate) * 0.05
    if (Math.abs(target - rate) < 0.003) rate = target
    track.value?.getAnimations().forEach(a => (a.playbackRate = rate))
    if (rate !== target) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

watch(() => props.slow, slow => easeTo(slow ? 0 : 1))
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <div class="marquee overflow-hidden" aria-hidden="true">
    <div
      ref="track"
      class="marquee-track flex w-max"
      :class="direction === 'right' ? 'marquee-reverse' : ''"
      :style="{ animationDuration: `${duration}s` }"
    >
      <!-- Two identical groups so the -50% translate loops seamlessly -->
      <div v-for="group in 2" :key="group" class="flex shrink-0 gap-4 pr-4">
        <div
          v-for="item in items"
          :key="`${group}-${item.label}`"
          class="flex w-64 shrink-0 items-center gap-3 rounded-2xl bg-elevated/80 p-4 ring ring-default backdrop-blur"
        >
          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-labs-blue/10 text-labs-blue">
            <UIcon :name="item.icon" class="size-6" />
          </span>
          <span class="min-w-0">
            <span class="block truncate font-semibold text-highlighted">{{ item.label }}</span>
            <span v-if="item.caption" class="block truncate text-sm text-muted">{{ item.caption }}</span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.marquee {
  mask-image: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent);
}

.marquee-track {
  animation: marquee-scroll linear infinite;
}

.marquee-reverse {
  animation-direction: reverse;
}

@keyframes marquee-scroll {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

@media (prefers-reduced-motion: reduce) {
  .marquee-track { animation: none; }
}
</style>
