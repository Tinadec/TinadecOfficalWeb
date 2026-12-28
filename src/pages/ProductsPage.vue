<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowRight, ArrowUpRight } from '@lucide/vue'
import CopyCommand from '@/components/CopyCommand.vue'
import { PRODUCTS, productPath, type ProductCategory } from '@/data/products'

const { t } = useI18n()

const groups = computed(() => {
  const order: ProductCategory[] = ['flagship', 'developer', 'foundation']
  return order.map((cat) => ({
    key: cat,
    label: t(`products.categories.${cat}`),
    items: PRODUCTS.filter((p) => p.category === cat),
  }))
})
</script>

<template>
  <div class="site-outer pt-16 pb-24 sm:pt-20">
    <div class="site-container">
      <div class="max-w-2xl">
        <h1 class="site-h1 text-[clamp(2rem,4vw,3rem)]">
          {{ t('productsPage.title') }}
        </h1>
        <p class="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          {{ t('productsPage.subtitle') }}
        </p>
      </div>

      <div class="mt-14 space-y-14">
        <section v-for="group in groups" :key="group.key">
          <h2 class="border-b border-[var(--border-muted)] pb-3 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            {{ group.label }}
          </h2>

          <div class="divide-y divide-[var(--border-muted)]">
            <article
              v-for="product in group.items"
              :key="product.key"
              class="grid gap-6 py-8 lg:grid-cols-12"
            >
              <div class="min-w-0 lg:col-span-4">
                <h3 class="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                  {{ t(`${product.i18nKey}.name`) }}
                </h3>
                <p class="mt-1.5 font-mono text-xs text-[var(--text-muted)]">
                  {{ t(`${product.i18nKey}.license`) }}
                </p>
                <p class="mt-3 font-mono text-xs leading-relaxed text-[var(--text-muted)]">
                  {{ t(`${product.i18nKey}.stack`) }}
                </p>
              </div>

              <div class="min-w-0 lg:col-span-8">
                <p class="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {{ t(`${product.i18nKey}.lead`) }}
                </p>

                <div class="mt-4 max-w-xl overflow-hidden">
                  <CopyCommand :command="product.installCmd" compact class="w-full" />
                </div>

                <div class="mt-5 flex flex-wrap items-center gap-4">
                  <router-link :to="productPath(product)" class="btn-primary">
                    <span>{{ t('common.learnMore') }}</span>
                    <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
                  </router-link>
                  <a
                    v-if="product.liveUrl"
                    :href="product.liveUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn-secondary"
                  >
                    <span>{{ t('common.openLive') }}</span>
                    <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    :href="product.repoUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn-link"
                  >
                    <span>{{ t('common.viewRepo') }}</span>
                    <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
