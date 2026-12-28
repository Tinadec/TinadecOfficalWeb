<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowRight, ArrowUpRight } from '@lucide/vue'
import { COMMUNITY_LINKS } from '@/data/products'

const { t, locale } = useI18n()
const isZh = computed(() => locale.value === 'zh-CN')
const mediaBase = import.meta.env.BASE_URL

const shot = (name: string) =>
  `${mediaBase}media/screenshots/${name}-${isZh.value ? 'zh' : 'en'}.webp`

// Band 1: TinadecOffice real-capture switcher
type OfficeTab = 'spatial' | 'dashboard' | 'board'
const officeTab = ref<OfficeTab>('spatial')
const officeSrc = computed(() => {
  if (officeTab.value === 'dashboard') return shot('office-dashboard')
  if (officeTab.value === 'board') return shot('office-board')
  return shot('office-spatial')
})

// Band 2: Partner Mode real-capture switcher (moved right after Office)
type PartnerTab = 'desk' | 'pets'
const partnerTab = ref<PartnerTab>('desk')
const partnerSrc = computed(() =>
  partnerTab.value === 'pets' ? shot('office-pets') : shot('office-partner'),
)

// Band 3: TinadecDenv (live room / node bus capture)
type DenvTab = 'room' | 'nodes'
const denvTab = ref<DenvTab>('room')
</script>

<template>
  <div>
    <!-- Main Hero: tight gap below fixed navbar, Tinadec's own voice + subtitle -->
    <section class="site-outer pt-6 pb-12 sm:pt-11 sm:pb-20">
      <div class="site-container">
        <div class="max-w-2xl">
          <h1 class="site-h1 text-[clamp(1.75rem,3vw,2.35rem)] text-[var(--text-primary)]">
            {{ t('cursor.hero.title') }}
          </h1>
          <p class="mt-2.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
            {{ t('cursor.hero.subtitle') }}
          </p>

          <div class="mt-5 flex flex-wrap items-center gap-2.5">
            <router-link to="/download/" class="pill-primary">
              <span>{{ t('cursor.hero.ctaPrimary') }}</span>
            </router-link>
            <router-link to="/products/" class="pill-secondary">
              <span>{{ t('cursor.hero.ctaSecondary') }}</span>
              <ArrowRight class="h-4 w-4" aria-hidden="true" />
            </router-link>
          </div>
        </div>

        <!-- 1300px wide showcase pad: full natural 16:10 image, zero crop -->
        <div class="cursor-pad mt-9 sm:mt-10">
          <div class="capture-frame">
            <img
              :src="shot('office-workbench')"
              :alt="t('captures.office.workbench.alt')"
              class="block h-auto w-full"
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- Band 1: Text Left (30%) | Real TinadecOffice Captures Right (68%) -->
    <section class="site-outer cursor-band">
      <div class="site-container">
        <div class="cursor-band-card grid gap-8 lg:grid-cols-12 lg:items-center">
          <div class="min-w-0 lg:col-span-4 lg:px-5">
            <h2 class="cursor-band-title">{{ t('cursor.band1.title') }}</h2>
            <p class="cursor-band-body mt-2">{{ t('cursor.band1.body') }}</p>
            <router-link to="/products/tinadec-office/" class="cursor-link mt-5">
              <span>{{ t('cursor.band1.cta') }}</span>
              <ArrowRight class="h-4 w-4" aria-hidden="true" />
            </router-link>
          </div>

          <div class="cursor-pad min-w-0 lg:col-span-8">
            <div class="mb-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap" role="tablist">
              <button
                type="button"
                role="tab"
                :aria-selected="officeTab === 'spatial'"
                class="min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                :class="officeTab === 'spatial' ? 'bg-[var(--bg-primary-button)] text-[var(--text-on-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                @click="officeTab = 'spatial'"
              >
                {{ t('cursor.band1.tabSpatial') }}
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="officeTab === 'dashboard'"
                class="min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                :class="officeTab === 'dashboard' ? 'bg-[var(--bg-primary-button)] text-[var(--text-on-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                @click="officeTab = 'dashboard'"
              >
                {{ t('cursor.band1.tabDashboard') }}
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="officeTab === 'board'"
                class="min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                :class="officeTab === 'board' ? 'bg-[var(--bg-primary-button)] text-[var(--text-on-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                @click="officeTab = 'board'"
              >
                {{ t('cursor.band1.tabBoard') }}
              </button>
            </div>
            <div class="capture-frame">
              <img
                :src="officeSrc"
                :alt="t('cursor.band1.title')"
                class="block h-auto w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Band 2 (Alternating): Partner Mode Left (68%) | Text Right (30%) -->
    <section class="site-outer cursor-band">
      <div class="site-container">
        <div class="cursor-band-card grid gap-8 lg:grid-cols-12 lg:items-center">
          <div class="cursor-pad order-2 min-w-0 lg:order-1 lg:col-span-8">
            <div class="mb-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap" role="tablist">
              <button
                type="button"
                role="tab"
                :aria-selected="partnerTab === 'desk'"
                class="min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                :class="partnerTab === 'desk' ? 'bg-[var(--bg-primary-button)] text-[var(--text-on-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                @click="partnerTab = 'desk'"
              >
                {{ t('cursor.band4.tabDesk') }}
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="partnerTab === 'pets'"
                class="min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                :class="partnerTab === 'pets' ? 'bg-[var(--bg-primary-button)] text-[var(--text-on-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                @click="partnerTab = 'pets'"
              >
                {{ t('cursor.band4.tabPets') }}
              </button>
            </div>
            <div class="capture-frame">
              <img
                :src="partnerSrc"
                :alt="t('cursor.band4.title')"
                class="block h-auto w-full"
              />
            </div>
          </div>

          <div class="order-1 min-w-0 lg:order-2 lg:col-span-4 lg:px-5">
            <h2 class="cursor-band-title">{{ t('cursor.band4.title') }}</h2>
            <p class="cursor-band-body mt-2">{{ t('cursor.band4.body') }}</p>
            <router-link to="/products/tinadec-office/" class="cursor-link mt-6">
              <span>{{ t('cursor.band4.cta') }}</span>
              <ArrowRight class="h-4 w-4" aria-hidden="true" />
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- Band 3 (Alternating): Text Left (30%) | TinadecDenv Captures Right (68%) -->
    <section class="site-outer cursor-band">
      <div class="site-container">
        <div class="cursor-band-card grid gap-8 lg:grid-cols-12 lg:items-center">
          <div class="min-w-0 lg:col-span-4 lg:px-5">
            <h2 class="cursor-band-title">{{ t('cursor.band2.title') }}</h2>
            <p class="cursor-band-body mt-2">{{ t('cursor.band2.body') }}</p>
            <div class="mt-6 flex flex-wrap items-center gap-5">
              <a :href="COMMUNITY_LINKS.denvCloud" target="_blank" rel="noopener noreferrer" class="cursor-link">
                <span>denv.lincube.top</span>
                <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
              </a>
              <router-link to="/products/tinadec-denv/" class="cursor-link text-[var(--text-secondary)]">
                <span>{{ t('cursor.band2.cta') }}</span>
                <ArrowRight class="h-4 w-4" aria-hidden="true" />
              </router-link>
            </div>
          </div>

          <div class="cursor-pad min-w-0 lg:col-span-8">
            <div class="mb-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap" role="tablist">
              <button
                type="button"
                role="tab"
                :aria-selected="denvTab === 'room'"
                class="min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                :class="denvTab === 'room' ? 'bg-[var(--bg-primary-button)] text-[var(--text-on-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                @click="denvTab = 'room'"
              >
                {{ t('cursor.band2.tabRoom') }}
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="denvTab === 'nodes'"
                class="min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                :class="denvTab === 'nodes' ? 'bg-[var(--bg-primary-button)] text-[var(--text-on-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
                @click="denvTab = 'nodes'"
              >
                {{ t('cursor.band2.tabNodes') }}
              </button>
            </div>

            <div class="capture-frame">
              <img
                :src="denvTab === 'room' ? shot('denv-chat') : shot('denv-nodes')"
                :alt="denvTab === 'room' ? t('cursor.band2.tabRoom') : t('cursor.band2.tabNodes')"
                class="block h-auto w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Band 4 (Alternating): TinadecTerminal Left (68%) | Text Right (30%) -->
    <section class="site-outer cursor-band">
      <div class="site-container">
        <div class="cursor-band-card grid gap-8 lg:grid-cols-12 lg:items-center">
          <div class="cursor-pad order-2 min-w-0 lg:order-1 lg:col-span-8">
            <div class="capture-frame">
              <img
                :src="shot('terminal-cli')"
                :alt="t('cursor.band3.title')"
                class="block h-auto w-full"
              />
            </div>
          </div>

          <div class="order-1 min-w-0 lg:order-2 lg:col-span-4 lg:px-5">
            <h2 class="cursor-band-title">{{ t('cursor.band3.title') }}</h2>
            <p class="cursor-band-body mt-2">{{ t('cursor.band3.body') }}</p>
            <router-link to="/products/tinadec-terminal/" class="cursor-link mt-6">
              <span>{{ t('cursor.band3.cta') }}</span>
              <ArrowRight class="h-4 w-4" aria-hidden="true" />
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- 3-Card Foundations Strip -->
    <section class="site-outer cursor-band">
      <div class="site-container">
        <h2 class="site-h2 mb-6 text-2xl">{{ t('homeIndex.title') }}</h2>
        <div class="grid gap-4 md:grid-cols-3">
          <div class="surface-panel flex flex-col p-6">
            <h3 class="text-[17px] font-medium text-[var(--text-primary)]">{{ t('products.items.core.name') }}</h3>
            <p class="mt-2 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
              {{ t('products.items.core.tagline') }}
            </p>
            <router-link to="/products/tinadec-core/" class="cursor-link mt-4 !text-[14px]">
              <span>{{ t('common.learnMore') }}</span>
              <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
            </router-link>
            <div class="mt-auto pt-6">
              <div class="rounded-md border border-[var(--border-card)] bg-[var(--pad-bg)] p-4 font-mono text-xs leading-7 text-[var(--text-secondary)]">
                <div class="text-[var(--text-primary)]">TinadecCore.Runtime</div>
                <div>.NET 11 &nbsp;&nbsp;MIT License</div>
                <div>SQLite &nbsp;&nbsp;PostgreSQL</div>
                <div>DmaEA &nbsp;&nbsp;Approvals &nbsp;&nbsp;ACP</div>
              </div>
            </div>
          </div>

          <div class="surface-panel flex flex-col p-6">
            <h3 class="text-[17px] font-medium text-[var(--text-primary)]">{{ t('products.items.terminal.name') }}</h3>
            <p class="mt-2 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
              {{ t('products.items.terminal.tagline') }}
            </p>
            <router-link to="/products/tinadec-terminal/" class="cursor-link mt-4 !text-[14px]">
              <span>{{ t('common.learnMore') }}</span>
              <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
            </router-link>
            <div class="mt-auto pt-6">
              <div class="rounded-md border border-[var(--border-card)] bg-[var(--pad-bg)] p-4 font-mono text-xs leading-7 text-[var(--text-secondary)]">
                <div class="text-[var(--text-primary)]">Hand / Full</div>
                <div>{{ t('products.items.terminal.contract') }}</div>
                <div>Windows &nbsp;&nbsp;macOS &nbsp;&nbsp;Linux</div>
                <div>NativeAOT &nbsp;&nbsp;Terminal.Gui v2</div>
              </div>
            </div>
          </div>

          <div class="surface-panel flex flex-col p-6">
            <h3 class="text-[17px] font-medium text-[var(--text-primary)]">{{ t('products.items.ui.name') }}</h3>
            <p class="mt-2 text-[14.5px] leading-relaxed text-[var(--text-secondary)]">
              {{ t('products.items.ui.tagline') }}
            </p>
            <router-link to="/products/tinadec-ui/" class="cursor-link mt-4 !text-[14px]">
              <span>{{ t('common.learnMore') }}</span>
              <ArrowRight class="h-3.5 w-3.5" aria-hidden="true" />
            </router-link>
            <div class="mt-auto pt-6">
              <div class="capture-frame">
                <img
                  :src="shot('office-controls')"
                  :alt="t('products.items.ui.name')"
                  class="block h-auto w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Closing CTA -->
    <section class="site-outer pt-16 pb-28 text-center">
      <div class="site-container">
        <h2 class="cursor-closing-title">{{ t('closing.title') }}</h2>
        <div class="mt-6">
          <router-link to="/download/" class="pill-primary">
            <span>{{ t('closing.primary') }}</span>
            <ArrowRight class="h-4 w-4" aria-hidden="true" />
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>
