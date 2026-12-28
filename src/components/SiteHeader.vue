<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Menu, X } from '@lucide/vue'
import BrandMark from '@/components/BrandMark.vue'
import BrandWordmark from '@/components/BrandWordmark.vue'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import { COMMUNITY_LINKS } from '@/data/products'

const { t, locale } = useI18n()
const route = useRoute()

const scrolled = ref(false)
const mobileOpen = ref(false)

const blogPath = computed(() => (locale.value === 'en' ? '/en/blog/' : '/blog/'))
const navItems = computed(() => [
  { to: '/products/', label: t('nav.products'), match: route.path.startsWith('/products') },
  { to: '/architecture/', label: t('nav.architecture'), match: route.path.startsWith('/architecture') },
  { to: blogPath.value, label: t('nav.blog'), match: route.path.startsWith('/blog') || route.path.startsWith('/en/blog') },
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
          class="inline-flex shrink-0 items-center gap-2 text-[var(--text-primary)] transition-opacity hover:opacity-80"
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
          class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-default)] text-[var(--text-primary)] md:hidden"
          :aria-label="mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')"
          :aria-expanded="mobileOpen"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="h-4 w-4" aria-hidden="true" />
          <Menu v-else class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <Transition name="page-fade">
      <div
        v-if="mobileOpen"
        class="border-t border-[var(--border-muted)] bg-[var(--bg-primary)] md:hidden"
      >
        <div class="site-outer py-4">
          <div class="flex flex-col gap-1">
            <router-link
              v-for="item in navItems"
              :key="item.to"
              :to="item.to"
              class="rounded-md px-2 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {{ item.label }}
            </router-link>
            <div class="mt-3 flex items-center justify-between gap-3 border-t border-[var(--border-muted)] pt-3">
              <LanguageSwitcher />
              <a
                :href="COMMUNITY_LINKS.githubOrg"
                target="_blank"
                rel="noopener noreferrer"
                class="text-xs text-[var(--text-secondary)]"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>
