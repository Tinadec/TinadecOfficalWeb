<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight, Download, Monitor, ShieldCheck } from '@lucide/vue'
import { COMMUNITY_LINKS } from '@/data/products'

interface GitHubAsset {
  name: string
  size: number
  browser_download_url: string
}

interface GitHubRelease {
  tag_name: string
  name: string | null
  prerelease: boolean
  draft: boolean
  published_at: string | null
  html_url: string
  assets: GitHubAsset[]
}

interface InstallerItem {
  id: 'win-setup' | 'win-portable' | 'mac-arm64' | 'linux-deb'
  os: 'windows' | 'macos' | 'linux'
  labelKey: string
  subKey: string
  ext: string
  asset: GitHubAsset
}

const CACHE_KEY = 'tinadec.office.releases.v1'
const CACHE_TTL_MS = 5 * 60 * 1000
const RELEASES_API = 'https://api.github.com/repos/Tinadec/TinadecOffice/releases?per_page=20'

const { t, locale } = useI18n()

type Channel = 'stable' | 'nightly'
const channel = ref<Channel>('stable')
const loading = ref(true)
const errorState = ref(false)
const stableRelease = ref<GitHubRelease | null>(null)
const nightlyRelease = ref<GitHubRelease | null>(null)

const detectedOs = computed<'windows' | 'macos' | 'linux'>(() => {
  if (typeof navigator === 'undefined') return 'windows'
  const ua = `${navigator.userAgent} ${navigator.platform}`.toLowerCase()
  if (ua.includes('mac')) return 'macos'
  if (ua.includes('linux')) return 'linux'
  return 'windows'
})

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return ''
  const mb = bytes / (1024 * 1024)
  if (mb >= 100) return `${mb.toFixed(0)} MB`
  return `${mb.toFixed(1)} MB`
}

function formatDate(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(locale.value === 'zh-CN' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d)
}

function extractInstallers(release: GitHubRelease | null): InstallerItem[] {
  if (!release?.assets?.length) return []
  const items: InstallerItem[] = []
  const find = (re: RegExp) => release.assets.find((a) => re.test(a.name))

  const winSetup = find(/^TinadecOffice-.*-win-x64-setup\.exe$/i)
  if (winSetup) {
    items.push({
      id: 'win-setup',
      os: 'windows',
      labelKey: 'downloadPage.platforms.winSetup',
      subKey: 'downloadPage.platforms.winSetupSub',
      ext: '.exe',
      asset: winSetup,
    })
  }

  const winPortable = find(/^TinadecOffice-.*-win-x64-portable\.exe$/i)
  if (winPortable) {
    items.push({
      id: 'win-portable',
      os: 'windows',
      labelKey: 'downloadPage.platforms.winPortable',
      subKey: 'downloadPage.platforms.winPortableSub',
      ext: '.exe',
      asset: winPortable,
    })
  }

  const macDmg = find(/^TinadecOffice-.*-osx-arm64\.dmg$/i)
  if (macDmg) {
    items.push({
      id: 'mac-arm64',
      os: 'macos',
      labelKey: 'downloadPage.platforms.macArm64',
      subKey: 'downloadPage.platforms.macArm64Sub',
      ext: '.dmg',
      asset: macDmg,
    })
  }

  const linuxDeb = find(/^TinadecOffice-.*-linux-x64\.deb$/i)
  if (linuxDeb) {
    items.push({
      id: 'linux-deb',
      os: 'linux',
      labelKey: 'downloadPage.platforms.linuxDeb',
      subKey: 'downloadPage.platforms.linuxDebSub',
      ext: '.deb',
      asset: linuxDeb,
    })
  }

  return items
}

function applyReleases(list: GitHubRelease[]) {
  const published = list.filter((r) => !r.draft)
  stableRelease.value = published.find((r) => !r.prerelease) ?? null
  nightlyRelease.value =
    published.find((r) => r.prerelease && /nightly/i.test(r.tag_name)) ??
    published.find((r) => r.prerelease) ??
    null
}

async function fetchReleases() {
  loading.value = true
  errorState.value = false
  try {
    const cachedRaw = sessionStorage.getItem(CACHE_KEY)
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw) as { at: number; data: GitHubRelease[] }
      if (Date.now() - cached.at < CACHE_TTL_MS && Array.isArray(cached.data)) {
        applyReleases(cached.data)
        loading.value = false
        return
      }
    }
  } catch {
    // Ignore storage read errors
  }

  try {
    const res = await fetch(RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!res.ok) throw new Error(`GitHub API ${res.status}`)
    const data = (await res.json()) as GitHubRelease[]
    applyReleases(data)
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }))
    } catch {
      // Ignore storage quota errors
    }
  } catch {
    errorState.value = true
  } finally {
    loading.value = false
  }
}

const activeRelease = computed(() =>
  channel.value === 'stable' ? stableRelease.value : nightlyRelease.value,
)

const installers = computed(() => extractInstallers(activeRelease.value))

const recommendedInstaller = computed(() => {
  const list = installers.value
  if (!list.length) return null
  if (detectedOs.value === 'windows') {
    return list.find((i) => i.id === 'win-setup') ?? list[0]
  }
  return list.find((i) => i.os === detectedOs.value) ?? list[0]
})

const checksumAsset = computed(
  () => activeRelease.value?.assets.find((a) => a.name === 'SHA256SUMS') ?? null,
)

const displayVersion = computed(() => {
  const rel = activeRelease.value
  if (!rel) return ''
  return rel.name?.trim() || rel.tag_name
})

onMounted(() => {
  void fetchReleases()
})
</script>

<template>
  <div class="site-outer pt-12 pb-24 sm:pt-14">
    <div class="site-container">
      <div class="max-w-2xl">
        <h1 class="site-h1 text-[clamp(2rem,4vw,3rem)]">
          {{ t('downloadPage.title') }}
        </h1>
        <p class="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          {{ t('downloadPage.subtitle') }}
        </p>
      </div>

      <!-- Primary Download: TinadecOffice (live GitHub Releases: Stable & Nightly) -->
      <section class="surface-panel mt-8 p-4 sm:mt-10 sm:p-8">
        <div class="flex flex-col gap-5 border-b border-[var(--border-muted)] pb-6 md:flex-row md:items-end md:justify-between">
          <div class="min-w-0">
            <div class="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
              <Monitor class="h-4 w-4" aria-hidden="true" />
              <span>{{ t('downloadPage.officeCard.badge') }}</span>
            </div>
            <h2 class="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {{ t('downloadPage.officeCard.title') }}
            </h2>
            <p class="mt-1.5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
              {{ t('downloadPage.officeCard.body') }}
            </p>
          </div>

          <!-- Stable / Nightly channel toggle -->
          <div class="inline-flex max-w-full shrink-0 items-center overflow-x-auto rounded-full border border-[var(--border-default)] bg-[var(--pad-bg)] p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist">
            <button
              type="button"
              role="tab"
              :aria-selected="channel === 'stable'"
              class="min-h-[36px] shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:px-4"
              :class="channel === 'stable' ? 'bg-[var(--bg-primary-button)] text-[var(--text-on-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
              @click="channel = 'stable'"
            >
              {{ t('downloadPage.channels.stable') }}
              <span v-if="stableRelease" class="ml-1.5 font-mono opacity-80">{{ stableRelease.tag_name }}</span>
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="channel === 'nightly'"
              class="min-h-[36px] shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:px-4"
              :class="channel === 'nightly' ? 'bg-[var(--bg-primary-button)] text-[var(--text-on-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'"
              @click="channel = 'nightly'"
            >
              {{ t('downloadPage.channels.nightly') }}
              <span v-if="nightlyRelease" class="ml-1.5 font-mono opacity-80">{{ nightlyRelease.tag_name.replace(/^nightly-/i, '') }}</span>
            </button>
          </div>
        </div>

        <!-- Loading state -->
        <div v-if="loading" class="grid gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="n in 4" :key="n" class="h-24 animate-pulse rounded-md border border-[var(--border-card)] bg-[var(--pad-bg)]" />
        </div>

        <!-- Error / Rate-limit fallback -->
        <div v-else-if="errorState || !activeRelease" class="flex flex-col items-start justify-between gap-4 pt-6 sm:flex-row sm:items-center">
          <p class="text-sm text-[var(--text-secondary)]">
            {{ errorState ? t('downloadPage.fetchError') : t('downloadPage.channelEmpty') }}
          </p>
          <a :href="COMMUNITY_LINKS.officeReleases" target="_blank" rel="noopener noreferrer" class="btn-primary">
            <span>{{ t('downloadPage.officeCard.cta') }}</span>
            <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <!-- Live Release content -->
        <div v-else class="pt-6">
          <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span class="font-medium text-[var(--text-primary)]">{{ displayVersion }}</span>
              <span v-if="channel === 'nightly'" class="rounded-full border border-[var(--border-default)] bg-[var(--pad-bg)] px-2.5 py-0.5 text-xs text-[var(--text-secondary)]">
                {{ t('downloadPage.channels.nightlyHint') }}
              </span>
              <span v-if="activeRelease.published_at" class="text-xs text-[var(--text-muted)]">
                {{ formatDate(activeRelease.published_at) }}
              </span>
            </div>

            <a
              v-if="recommendedInstaller"
              :href="recommendedInstaller.asset.browser_download_url"
              class="btn-primary"
            >
              <Download class="h-4 w-4" aria-hidden="true" />
              <span>{{ t('downloadPage.downloadFor', { target: t(recommendedInstaller.labelKey) }) }}</span>
            </a>
          </div>

          <div class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <a
              v-for="item in installers"
              :key="item.id"
              :href="item.asset.browser_download_url"
              class="group flex flex-col justify-between rounded-md border bg-[var(--pad-bg)] p-4 transition-colors hover:bg-[var(--surface-hover)]"
              :class="recommendedInstaller?.id === item.id ? 'border-[var(--border-strong)]' : 'border-[var(--border-card)]'"
            >
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="text-sm font-medium text-[var(--text-primary)]">{{ t(item.labelKey) }}</div>
                  <div class="mt-0.5 text-xs text-[var(--text-muted)]">{{ t(item.subKey) }}</div>
                </div>
                <Download class="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-colors group-hover:text-[var(--text-primary)]" aria-hidden="true" />
              </div>
              <div class="mt-4 flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span class="font-mono">{{ item.ext }}</span>
                <span class="font-mono tabular-nums">{{ formatBytes(item.asset.size) }}</span>
              </div>
            </a>
          </div>

          <div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]">
            <a
              v-if="checksumAsset"
              :href="checksumAsset.browser_download_url"
              class="inline-flex min-h-[32px] items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
            >
              <ShieldCheck class="h-3.5 w-3.5" aria-hidden="true" />
              <span>SHA256SUMS</span>
            </a>
            <a
              :href="activeRelease.html_url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-[32px] items-center gap-1 transition-colors hover:text-[var(--text-primary)]"
            >
              <span>{{ t('downloadPage.releaseNotes') }}</span>
              <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              :href="COMMUNITY_LINKS.officeReleases"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-[32px] items-center gap-1 transition-colors hover:text-[var(--text-primary)]"
            >
              <span>{{ t('downloadPage.allVersions') }}</span>
              <ArrowUpRight class="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <!-- Secondary Entry: TinadecDenv (direct redirect to Denv official website) -->
      <section class="surface-panel mt-6 flex flex-col gap-5 p-4 sm:p-8 md:flex-row md:items-center md:justify-between">
        <div class="max-w-xl">
          <p class="text-xs text-[var(--text-muted)]">{{ t('downloadPage.denvCard.badge') }}</p>
          <h2 class="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {{ t('downloadPage.denvCard.title') }}
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
            {{ t('downloadPage.denvCard.body') }}
          </p>
        </div>

        <div class="shrink-0">
          <a
            :href="COMMUNITY_LINKS.denvCloud"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary"
          >
            <span>{{ t('downloadPage.denvCard.cta') }}</span>
            <ArrowUpRight class="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  </div>
</template>
