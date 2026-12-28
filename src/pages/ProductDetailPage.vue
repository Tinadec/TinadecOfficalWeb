<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, ArrowRight, ArrowUpRight } from '@lucide/vue'
import CopyCommand from '@/components/CopyCommand.vue'
import { adjacentProducts, productBySlug, productPath } from '@/data/products'

const { t, tm, locale } = useI18n()
const route = useRoute()
const mediaBase = import.meta.env.BASE_URL

const slug = computed(() => (typeof route.params.slug === 'string' ? route.params.slug : ''))
const product = computed(() => (slug.value ? productBySlug(slug.value) : undefined))
const neighbors = computed(() => (product.value ? adjacentProducts(product.value) : {}))

const highlights = computed(() => {
  if (!product.value) return []
  const raw = tm(`${product.value.i18nKey}.highlights`)
  return Array.isArray(raw) ? (raw as string[]) : []
})

const screenshotSrc = computed(() => {
  const s = product.value?.screenshot
  if (!s) return ''
  return `${mediaBase}${locale.value === 'en' ? s.en : s.zh}`
})
</script>

<template>
  <div class="site-outer pt-14 pb-24 sm:pt-16">
    <div class="site-container">
      <div v-if="!product" class="max-w-lg py-20">
        <p class="font-mono text-xs text-[var(--text-muted)]">404</p>
        <h1 class="site-h1 mt-2 text-3xl">{{ t('productsPage.notFoundTitle') }}</h1>
        <p class="mt-3 text-sm text-[var(--text-secondary)]">{{ t('productsPage.notFoundBody') }}</p>
        <router-link to="/products/" class="btn-primary mt-7">
          <ArrowLeft class="h-4 w-4" aria-hidden="true" />
          <span>{{ t('common.backToProducts') }}</span>
        </router-link>
      </div>

      <template v-else>
        <router-link to="/products/" class="btn-link">
          <ArrowLeft class="h-3.5 w-3.5" aria-hidden="true" />
          <span>{{ t('common.backToProducts') }}</span>
        </router-link>

        <div class="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div class="min-w-0 lg:col-span-8">
            <h1 class="site-h1 text-[clamp(2rem,4vw,3.1rem)]">
              {{ t(`${product.i18nKey}.name`) }}
            </h1>
            <p class="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              {{ t(`${product.i18nKey}.lead`) }}
            </p>

            <div class="mt-6 flex flex-wrap items-center gap-3">
              <a
                v-if="product.releaseUrl"
                :href="product.releaseUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-primary"
              >
                <span>{{ t('common.releases') }}</span>
                <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                v-if="product.liveUrl"
                :href="product.liveUrl"
                target="_blank"
                rel="noopener noreferrer"
                :class="product.releaseUrl ? 'btn-secondary' : 'btn-primary'"
              >
                <span>{{ t('common.openLive') }}</span>
                <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                :href="product.repoUrl"
                target="_blank"
                rel="noopener noreferrer"
                :class="product.releaseUrl || product.liveUrl ? 'btn-secondary' : 'btn-primary'"
              >
                <span>{{ t('common.viewRepo') }}</span>
                <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div v-if="screenshotSrc" class="capture-frame mt-10">
              <img
                :src="screenshotSrc"
                :alt="t(product.screenshot!.altKey)"
                class="block h-auto w-full"
              />
            </div>

            <div class="mt-10 border-t border-[var(--border-muted)] pt-8">
              <h2 class="text-sm font-medium text-[var(--text-primary)]">
                {{ t('productsPage.highlightsTitle') }}
              </h2>
              <ul class="mt-4 divide-y divide-[var(--border-muted)]">
                <li
                  v-for="(item, idx) in highlights"
                  :key="idx"
                  class="flex items-baseline gap-4 py-3.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                >
                  <span class="font-mono text-xs tabular-nums text-[var(--text-muted)]">0{{ idx + 1 }}</span>
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
          </div>

          <aside class="min-w-0 lg:col-span-4">
            <div class="surface-panel sticky top-20 p-5 sm:p-6">
              <h2 class="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {{ t('productsPage.metaTitle') }}
              </h2>

              <dl class="mt-5 space-y-4 text-sm">
                <div>
                  <dt class="text-xs text-[var(--text-muted)]">{{ t('common.license') }}</dt>
                  <dd class="mt-1 font-mono text-xs text-[var(--text-primary)]">{{ t(`${product.i18nKey}.license`) }}</dd>
                </div>
                <div class="border-t border-[var(--border-muted)] pt-4">
                  <dt class="text-xs text-[var(--text-muted)]">{{ t('common.stack') }}</dt>
                  <dd class="mt-1 font-mono text-xs leading-relaxed text-[var(--text-primary)]">{{ t(`${product.i18nKey}.stack`) }}</dd>
                </div>
                <div class="border-t border-[var(--border-muted)] pt-4">
                  <dt class="text-xs text-[var(--text-muted)]">{{ t('common.platforms') }}</dt>
                  <dd class="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--text-primary)]">
                    <span v-for="plat in product.platforms" :key="plat">{{ plat }}</span>
                  </dd>
                </div>
                <div class="border-t border-[var(--border-muted)] pt-4">
                  <dt class="text-xs text-[var(--text-muted)]">{{ t('common.install') }}</dt>
                  <dd class="mt-2">
                    <CopyCommand :command="product.installCmd" compact class="w-full" />
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        <div class="mt-14 grid gap-4 border-t border-[var(--border-muted)] pt-8 sm:grid-cols-2">
          <router-link
            v-if="neighbors.prev"
            :to="productPath(neighbors.prev)"
            class="flex items-center gap-3 py-2 text-left text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft class="h-4 w-4" aria-hidden="true" />
            <div>
              <p class="font-mono text-[11px] text-[var(--text-muted)]">{{ t('common.prevProduct') }}</p>
              <p class="text-sm font-medium">{{ t(`${neighbors.prev.i18nKey}.name`) }}</p>
            </div>
          </router-link>
          <div v-else />

          <router-link
            v-if="neighbors.next"
            :to="productPath(neighbors.next)"
            class="flex items-center justify-end gap-3 py-2 text-right text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <div>
              <p class="font-mono text-[11px] text-[var(--text-muted)]">{{ t('common.nextProduct') }}</p>
              <p class="text-sm font-medium">{{ t(`${neighbors.next.i18nKey}.name`) }}</p>
            </div>
            <ArrowRight class="h-4 w-4" aria-hidden="true" />
          </router-link>
        </div>
      </template>
    </div>
  </div>
</template>
