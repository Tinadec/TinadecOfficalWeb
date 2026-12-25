<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'

const { t } = useI18n()
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
    <a href="#main" class="skip-link">{{ t('nav.skip') }}</a>
    <SiteHeader />
    <main id="main" tabindex="-1" class="flex-1 pt-[52px] outline-none">
      <router-view v-slot="{ Component }">
        <Transition name="page-fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </router-view>
    </main>
    <SiteFooter />
  </div>
</template>
