<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import OiaicFooterBanner from '@/components/OiaicFooterBanner.vue'
import ThemeSegmented from '@/components/ThemeSegmented.vue'
import { COMMUNITY_LINKS, PRODUCTS, productPath } from '@/data/products'

const { t, locale } = useI18n()
const year = new Date().getFullYear()
const legalPrefix = computed(() => (locale.value === 'en' ? '/en' : ''))
</script>

<template>
  <footer class="border-t border-[var(--border-muted)] bg-[var(--band-bg)]">
    <div class="site-outer py-12 sm:py-16">
      <div class="site-container">
        <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_270px] lg:items-stretch">
          <div class="grid min-w-0 grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 sm:gap-8">
          <div class="min-w-0">
            <h3 class="text-[13px] font-medium text-[var(--text-primary)]">{{ t('footer.colEcosystem') }}</h3>
            <ul class="mt-3 space-y-1 text-[13px]">
              <li v-for="p in PRODUCTS" :key="p.key">
                <router-link :to="productPath(p)" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                  {{ t(`${p.i18nKey}.name`) }}
                </router-link>
              </li>
            </ul>
          </div>

          <div class="min-w-0">
            <h3 class="text-[13px] font-medium text-[var(--text-primary)]">{{ t('footer.colPlatform') }}</h3>
            <ul class="mt-3 space-y-1 text-[13px]">
              <li><router-link to="/products/" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{{ t('nav.products') }}</router-link></li>
              <li><router-link to="/architecture/" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{{ t('nav.architecture') }}</router-link></li>
              <li><router-link :to="`${legalPrefix}/blog/`" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{{ t('nav.blog') }}</router-link></li>
              <li><router-link :to="`${legalPrefix}/papers/`" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{{ t('nav.papers') }}</router-link></li>
              <li><router-link to="/download/" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{{ t('nav.download') }}</router-link></li>
              <li><a :href="`${legalPrefix}/blog/rss.xml`" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">RSS</a></li>
              <li><a :href="COMMUNITY_LINKS.denvCloud" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">denv.lincube.top</a></li>
            </ul>
          </div>

          <div class="min-w-0">
            <h3 class="text-[13px] font-medium text-[var(--text-primary)]">{{ t('footer.colCommunity') }}</h3>
            <ul class="mt-3 space-y-1 text-[13px]">
              <li><a :href="COMMUNITY_LINKS.githubOrg" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">GitHub</a></li>
              <li><a :href="COMMUNITY_LINKS.discord" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Discord</a></li>
              <li><a :href="COMMUNITY_LINKS.feishu" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{{ t('footer.feishu') }}</a></li>
              <li><a :href="COMMUNITY_LINKS.x" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[30px] items-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]">X (@tinadecoffice)</a></li>
            </ul>
          </div>

          <div class="min-w-0">
            <h3 class="text-[13px] font-medium text-[var(--text-primary)]">{{ t('footer.colLinks') }}</h3>
            <ul class="mt-3 space-y-1 text-[13px]">
              <li><a :href="COMMUNITY_LINKS.officeReleases" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[30px] items-center break-words text-[var(--text-secondary)] hover:text-[var(--text-primary)]">TinadecOffice Releases</a></li>
              <li><a :href="COMMUNITY_LINKS.denvReleases" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[30px] items-center break-words text-[var(--text-secondary)] hover:text-[var(--text-primary)]">TinadecDenv Releases</a></li>
              <li class="pt-1 text-[var(--text-muted)]">{{ t('footer.qqGroup') }} <code class="font-mono text-[var(--text-secondary)]">{{ COMMUNITY_LINKS.qqGroup }}</code></li>
            </ul>
          </div>
          </div>

          <div class="min-w-0 lg:border-l lg:border-[var(--border-muted)] lg:pl-8">
            <OiaicFooterBanner />
          </div>
        </div>

        <div class="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--border-muted)] pt-6 text-xs text-[var(--text-muted)] sm:mt-16 sm:flex-row sm:items-center">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>© {{ year }} Tinadec</span>
            <router-link :to="`${legalPrefix}/terms/`" class="inline-flex min-h-[32px] items-center transition-colors hover:text-[var(--text-primary)]">{{ t('nav.terms') }}</router-link>
            <router-link :to="`${legalPrefix}/privacy/`" class="inline-flex min-h-[32px] items-center transition-colors hover:text-[var(--text-primary)]">{{ t('nav.privacy') }}</router-link>
            <span class="font-mono">ai.lincube.top</span>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <ThemeSegmented compact />
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>
