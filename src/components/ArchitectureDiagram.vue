<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

withDefaults(defineProps<{ compact?: boolean }>(), {
  compact: false,
})

const { t } = useI18n()
const selected = ref(0)

const layers = computed(() => [
  {
    index: '01',
    title: t('arch.layers.surfaces.title'),
    subtitle: t('arch.layers.surfaces.subtitle'),
    nodes: ['TinadecOffice', 'TinadecDenv', 'TinadecTerminal'],
    detail: t('arch.layers.surfaces.detail'),
  },
  {
    index: '02',
    title: t('arch.layers.bridge.title'),
    subtitle: t('arch.layers.bridge.subtitle'),
    nodes: ['Node Bus v1', 'TinadecTerminal (Hand)', 'External Agent CLI / ACP'],
    detail: t('arch.layers.bridge.detail'),
  },
  {
    index: '03',
    title: t('arch.layers.runtime.title'),
    subtitle: t('arch.layers.runtime.subtitle'),
    nodes: ['TinadecCore (MIT)', 'DmaEA', 'Approval Gate'],
    detail: t('arch.layers.runtime.detail'),
  },
  {
    index: '04',
    title: t('arch.layers.infra.title'),
    subtitle: t('arch.layers.infra.subtitle'),
    nodes: ['TinadecUI', 'Logto / OAuth', 'SQLite / PostgreSQL'],
    detail: t('arch.layers.infra.detail'),
  },
])

const current = computed(() => layers.value[selected.value] ?? layers.value[0])
</script>

<template>
  <div class="overflow-hidden rounded-[10px] border border-[var(--border-default)]">
    <div
      v-for="(layer, idx) in layers"
      :key="layer.index"
      class="border-b border-[var(--border-muted)] last:border-b-0"
    >
      <button
        type="button"
        class="grid w-full grid-cols-1 gap-3 px-5 py-4 text-left transition-colors sm:grid-cols-12 sm:items-center"
        :class="
          selected === idx
            ? 'bg-[var(--bg-tertiary)]'
            : 'bg-[var(--bg-primary)] hover:bg-[var(--bg-secondary)]'
        "
        @click="selected = idx"
      >
        <div class="flex items-baseline gap-4 sm:col-span-5">
          <span class="font-mono text-xs tabular-nums text-[var(--text-muted)]">{{ layer.index }}</span>
          <div>
            <div class="text-sm font-medium text-[var(--text-primary)]">{{ layer.title }}</div>
            <div class="mt-0.5 text-xs text-[var(--text-muted)]">{{ layer.subtitle }}</div>
          </div>
        </div>

        <div class="flex flex-wrap gap-x-4 gap-y-1 sm:col-span-7 sm:justify-end">
          <span
            v-for="node in layer.nodes"
            :key="node"
            class="font-mono text-xs text-[var(--text-secondary)]"
          >
            {{ node }}
          </span>
        </div>
      </button>

      <div
        v-if="!compact && selected === idx"
        class="border-t border-[var(--border-muted)] bg-[var(--bg-secondary)] px-5 py-4 pl-5 sm:pl-14"
      >
        <p class="max-w-3xl text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {{ current.detail }}
        </p>
      </div>
    </div>
  </div>
</template>
