<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ArchitectureDiagram from '@/components/ArchitectureDiagram.vue'

const { t, tm } = useI18n()

const deployCards = computed(() => {
  const raw = tm('archPage.deployCards')
  return Array.isArray(raw) ? (raw as Array<{ title: string; endpoint: string; body: string }>) : []
})

const principles = computed(() => {
  const raw = tm('arch.principles')
  return Array.isArray(raw) ? (raw as Array<{ title: string; body: string }>) : []
})
</script>

<template>
  <div class="site-outer pt-16 pb-24 sm:pt-20">
    <div class="site-container">
      <div class="max-w-2xl">
        <h1 class="site-h1 text-[clamp(2rem,4vw,3rem)]">
          {{ t('archPage.title') }}
        </h1>
        <p class="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          {{ t('archPage.subtitle') }}
        </p>
      </div>

      <section class="mt-12">
        <h2 class="mb-4 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
          {{ t('archPage.flowTitle') }}
        </h2>
        <ArchitectureDiagram />
      </section>

      <section class="site-section site-divider mt-16 !pb-0">
        <h2 class="site-h2 text-2xl">{{ t('archPage.deployTitle') }}</h2>
        <div class="mt-8 grid gap-8 md:grid-cols-3">
          <div v-for="card in deployCards" :key="card.title" class="border-t border-[var(--border-default)] pt-5">
            <p class="font-mono text-xs text-[var(--text-muted)]">{{ card.endpoint }}</p>
            <h3 class="mt-2 text-base font-medium text-[var(--text-primary)]">{{ card.title }}</h3>
            <p class="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">{{ card.body }}</p>
          </div>
        </div>
      </section>

      <section class="site-section site-divider mt-16 !pb-0">
        <h2 class="site-h2 text-2xl">{{ t('arch.principlesTitle') }}</h2>
        <div class="mt-8 grid gap-8 md:grid-cols-3">
          <div v-for="p in principles" :key="p.title" class="border-t border-[var(--border-default)] pt-5">
            <h3 class="text-base font-medium text-[var(--text-primary)]">{{ p.title }}</h3>
            <p class="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">{{ p.body }}</p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
