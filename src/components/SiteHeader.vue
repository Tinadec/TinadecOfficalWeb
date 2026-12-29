<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Menu, X } from '@lucide/vue'
import BrandMark from '@/components/BrandMark.vue'
import BrandWordmark from '@/components/BrandWordmark.vue'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import ThemeSegmented from '@/components/ThemeSegmented.vue'
import { COMMUNITY_LINKS } from '@/data/products'

const { t, locale } = useI18n()
const route = useRoute()

const scrolled = ref(false)
const mobileOpen = ref(false)

const blogPath = computed(() => (locale.value === 'en' ? '/en/blog/' : '/blog/'))
const papersPath = computed(() => (locale.value === 'en' ? '/en/papers/' : '/papers/'))
const navItems = computed(() => [
  { to: '/products/', label: t('nav.products'), match: route.path.startsWith('/products') },
  { to: '/architecture/', label: t('nav.architecture'), match: route.path.startsWith('/architecture') },
  { to: blogPath.value, label: t('nav.blog'), match: route.path.startsWith('/blog') || route.path.startsWith('/en/blog') },
  { to: papersPath.value, label: t('nav.papers'), match: route.path.startsWith('/papers') || route.path.startsWith('/en/papers') },
  { to: '/download/', label: t('nav.download'), match: route.path.startsWith('/download') },
])

function onScroll() {
  scrolled.value = window.scrollY > 8
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})

watch(() => route.fullPath, () => {
  mobileOpen.value = false
})
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 border-b transition-colors duration-150"
    :class="
      scrolled
        ? 'border-[var(--border-muted)] bg-[var(--bg-primary)]'
        : 'border-transparent bg-[var(--bg-primary)]'
    "
  >
    <div class="site-outer">
      <div class="site-container flex h-[52px] items-center justify-between gap-4">
        <!-- Left: brand -->
        <router-link
          to="/"
          class="inline-flex min-h-[44px] shrink-0 items-center gap-2 text-[var(--text-primary)] transition-opacity hover:opacity-80"
        >
          <BrandMark class-name="h-[17px] w-auto shrink-0" />
          <BrandWordmark class-name="h-[14px] w-auto shrink-0" />
        </router-link>

        <!-- Center: clean nav links (Cursor 3-zone navbar) -->
        <nav class="hidden items-center gap-6 md:flex" :aria-label="t('nav.menu')">
          <router-link
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="whitespace-nowrap text-[13.5px] transition-colors"
            :class="
              item.match
                ? 'font-medium text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            "
          >
            {{ item.label }}
          </router-link>
        </nav>

        <!-- Right: utility + outlined pill + solid pill -->
        <div class="hidden shrink-0 items-center gap-2.5 md:flex">
          <LanguageSwitcher />
          <a
            :href="COMMUNITY_LINKS.githubOrg"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex h-[30px] items-center rounded-full border border-[var(--border-default)] px-3.5 text-[12.5px] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)]"
          >
            GitHub
          </a>
          <router-link
            to="/download/"
            class="inline-flex h-[30px] items-center rounded-full bg-[var(--bg-primary-button)] px-3.5 text-[12.5px] font-medium text-[var(--text-on-primary)] transition-colors hover:bg-[var(--bg-primary-button-hover)]"
          >
            {{ t('nav.download') }}
          </router-link>
        </div>

        <button
          type="button"
          class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[var(--border-default)] text-[var(--text-primary)] md:hidden"
          :aria-label="mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')"
          :aria-expanded="mobileOpen"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="h-4 w-4" aria-hidden="true" />
          <Menu v-else class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <div
      v-if="mobileOpen"
      class="fixed inset-x-0 top-[52px] bottom-0 z-40 bg-black/55 backdrop-blur-[2px] md:hidden"
      @click="mobileOpen = false"
    />

    <div
      v-if="mobileOpen"
      class="relative z-50 border-t border-b border-[var(--border-muted)] bg-[var(--bg-primary)] shadow-xl md:hidden"
    >
      <div class="site-outer py-4">
        <div class="flex flex-col gap-1">
          <router-link
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="flex min-h-[44px] items-center rounded-md px-3 text-[15px] transition-colors"
            :class="
              item.match
                ? 'bg-[var(--band-bg)] font-medium text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--band-bg)] hover:text-[var(--text-primary)]'
            "
          >
            {{ item.label }}
          </router-link>

          <div class="mt-3 flex flex-col gap-3 border-t border-[var(--border-muted)] pt-4">
            <router-link
              to="/download/"
              class="inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--bg-primary-button)] text-[14px] font-medium text-[var(--text-on-primary)]"
            >
              {{ t('nav.download') }}
            </router-link>
            <div class="flex items-center justify-between gap-3">
              <LanguageSwitcher />
              <ThemeSegmented compact />
              <a
                :href="COMMUNITY_LINKS.githubOrg"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-[36px] items-center px-2 text-[13px] text-[var(--text-secondary)]"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
