<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, Copy } from '@lucide/vue'

withDefaults(defineProps<{ command: string; compact?: boolean }>(), {
  compact: false,
})

const { t } = useI18n()
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy(command: string) {
  try {
    await navigator.clipboard.writeText(command)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = command
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  copied.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    copied.value = false
  }, 1600)
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <button
    type="button"
    :aria-label="copied ? t('common.copied') : t('common.copyCmd')"
    class="group inline-flex min-w-0 max-w-full items-center gap-3 rounded-md border border-[var(--border-default)] bg-[var(--bg-secondary)] px-3 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
    :class="compact ? 'h-9 text-xs' : 'h-10 text-[13px]'"
    @click="copy(command)"
  >
    <span class="select-none font-mono text-[var(--text-muted)]" aria-hidden="true">$</span>
    <code class="truncate font-mono text-[var(--text-primary)]">{{ command }}</code>
    <span class="ml-auto inline-flex shrink-0 items-center text-[var(--text-muted)] transition-colors group-hover:text-[var(--text-primary)]">
      <Check v-if="copied" class="h-3.5 w-3.5 text-[var(--accent-success)]" aria-hidden="true" />
      <Copy v-else class="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  </button>
</template>
